import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RM } from '../lib/env.js'

/* dithered greyscale 3D scene: plant on rock (ordered Bayer dither, bone ink on black,
   colour blob follows the cursor). Models are quantised meshes in /models.json. */

const VS =
  'varying vec3 vN;varying vec3 vV;varying vec3 vC;void main(){vC=color;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}'
const FS =
  'precision mediump float;uniform float cell;uniform vec3 uM;uniform float uAmt;uniform float uRock;varying vec3 vN;varying vec3 vV;varying vec3 vC;uniform float uT;' +
  'float bayer(vec2 p){vec2 c=floor(p/cell);float a=mod(c.x,2.),b=mod(c.y,2.),e=mod(floor(c.x/2.),2.),d=mod(floor(c.y/2.),2.);return (abs(a-b)*8.+b*4.+abs(e-d)*2.+d)/16.+.03;}' +
  'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
  'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float k=max(dot(n,normalize(vec3(.55,.75,.9))),0.);float f=max(dot(n,normalize(vec3(-.8,-.3,.4))),0.)*.28;float r=pow(1.-max(dot(n,normalize(vV)),0.),2.6)*.5;float l=pow(k*.9+f+r+.1*(n.y*.5+.5),.85);' +
  'vec2 q=gl_FragCoord.xy-uM.xy;float an=atan(q.y,q.x);float w=vn(q/(uM.z*.55)+uT*.5)*.6+vn(q/(uM.z*.22)-uT*.9)*.4;float rr=uM.z*(.55+.9*w)*(1.+.28*sin(an*3.+uT*1.3));float m=smoothstep(rr,rr*.3,length(q))*uAmt;' +
  'if(l<bayer(gl_FragCoord.xy)*(1.-m))discard;' +
  'vec3 col=vC*vC*(.14+.9*l)*1.1+vec3(.9,.95,.8)*pow(k,18.)*.05;' +
  'gl_FragColor=vec4(mix(vec3(.804,.769,.729),col,m),1.);}'

function geo(d) {
  const raw = atob(d.b), u = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i)
  const q = new Uint16Array(u.buffer, 0, d.nv * 3)
  const ix = new Uint32Array(u.buffer, d.io, d.nf * 3)
  const p = new Float32Array(d.nv * 3)
  for (let i = 0; i < p.length; i++) p[i] = d.min[i % 3] + (q[i] / 65535) * d.size[i % 3]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p, 3))
  g.setIndex(new THREE.BufferAttribute(ix, 1))
  g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(u.buffer, d.co, d.nv * 3), 3, true))
  g.computeVertexNormals()
  return g
}

export default function Scene3D() {
  const cvRef = useRef(null)

  useEffect(() => {
    const cv = cvRef.current
    let dead = false, raf = 0, R = null
    const cleanups = []
    
    fetch('/models.json')
      .then((r) => r.json())
      .then((MODELS) => {
        if (dead) return
        try { R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false }) } catch (e) { return }

        const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
        const U = {
          cell: { value: 3 }, uM: { value: new THREE.Vector3(-1e4, -1e4, 150) },
          uAmt: { value: 0 }, uT: { value: 0 },
        }
        const mk = () =>
          new THREE.ShaderMaterial({
            side: THREE.DoubleSide, uniforms: { cell: U.cell, uM: U.uM, uAmt: U.uAmt, uT: U.uT },
            vertexColors: true, vertexShader: VS, fragmentShader: FS,
          })

        /* plant x2, rock below at y -2 x1.8, recentred on Y and Z */
        const rig = new THREE.Group(), ctr = new THREE.Group()
        const plant = new THREE.Mesh(geo(MODELS.plant), mk())
        const rock = new THREE.Mesh(geo(MODELS.rock), mk())
        plant.scale.setScalar(2)
        rock.position.set(0, -2, 0); rock.scale.setScalar(1.8)
        ctr.add(plant, rock); rig.add(ctr); S.add(rig)
        ctr.updateMatrixWorld(true)
        const bc = new THREE.Box3().setFromObject(ctr).getCenter(new THREE.Vector3())
        ctr.position.y -= bc.y; ctr.position.z -= bc.z

        let PR = 1
        const size = () => {
          const r = cv.parentNode.getBoundingClientRect(), pr = Math.min(devicePixelRatio || 1, 2)
          R.setPixelRatio(pr); R.setSize(r.width, r.height, false)
          U.cell.value = 2.1 * pr; PR = pr
          C.aspect = r.width / r.height
          C.position.set(0, 0.3, Math.max(7.5, 6.1 / C.aspect)); C.lookAt(0, 0, 0)
          C.updateProjectionMatrix()
          if (RM) R.render(S, C)
        }
        size()
        addEventListener('resize', size)
        cleanups.push(() => removeEventListener('resize', size))

        let mx = 0, my = 0, spin = 0.6, vis = true
        let tx = -1e4, ty = -1e4, cx = -1e4, cy = -1e4, tAmt = 0
        const onMove = (e) => {
          mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1
          const b = cv.getBoundingClientRect()
          const inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom
          tx = (e.clientX - b.left) * PR; ty = (b.bottom - e.clientY) * PR
          U.uM.value.z = Math.max(110, Math.min(b.width, b.height) * 0.2) * PR
          if (tAmt === 0 && U.uAmt.value < 0.02) { cx = tx; cy = ty }
          tAmt = inside ? 1 : 0
          if (RM) R.render(S, C)
        }
        const off = () => { tAmt = 0 }
        addEventListener('pointermove', onMove, { passive: true })
        document.addEventListener('pointerleave', off)
        addEventListener('blur', off)
        cleanups.push(() => {
          removeEventListener('pointermove', onMove)
          document.removeEventListener('pointerleave', off)
          removeEventListener('blur', off)
        })

        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting })
          io.observe(cv); cleanups.push(() => io.disconnect())
        }

        rig.rotation.set(0.1, spin, 0)
        const loop = () => {
          raf = requestAnimationFrame(loop)
          if (!vis) return
          spin += 0.0026
          rig.rotation.y += (spin + mx * 0.55 - rig.rotation.y) * 0.06
          rig.rotation.x += (-my * 0.22 + 0.08 - rig.rotation.x) * 0.06
          rig.position.x += (mx * 0.25 - rig.position.x) * 0.05
          rig.position.y += (-my * 0.15 - rig.position.y) * 0.05
          cx += (tx - cx) * 0.28; cy += (ty - cy) * 0.28
          U.uM.value.x = cx; U.uM.value.y = cy
          U.uAmt.value += (tAmt - U.uAmt.value) * 0.14
          R.render(S, C)
        }
        if (RM) R.render(S, C); else loop()
      })
      .catch((e) => console.warn('Scene3D: could not load models', e))

    return () => {
      dead = true; cancelAnimationFrame(raf)
      cleanups.forEach((f) => f())
      if (R) R.dispose()
    }
  }, [])

  return (
    <div className="art3d" aria-hidden="true">
      <div className="ring"></div>
      <canvas id="gl" ref={cvRef}></canvas>
    </div>
  )
}
