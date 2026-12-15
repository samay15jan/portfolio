import { useEffect, useRef } from 'react'
import portrait from '../assets/maker-0.jpg'

/* portrait: bone-on-black ordered dither, pixelated colour blob under the cursor */
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FS =
  '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
  'uniform sampler2D tx;uniform vec2 res;uniform vec2 uS;uniform vec2 uO;uniform vec3 uM;uniform float uAmt;uniform float uT;uniform float cell;uniform float pr;' +
  'float bayer(vec2 p){vec2 c=floor(p/cell);float a=mod(c.x,2.),b=mod(c.y,2.),e=mod(floor(c.x/2.),2.),d=mod(floor(c.y/2.),2.);return (abs(a-b)*8.+b*4.+abs(e-d)*2.+d)/16.+.03;}' +
  'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
  'vec3 samp(vec2 fc){return texture2D(tx,uO+(fc/res)*uS).rgb;}' +
  'void main(){vec2 fc=gl_FragCoord.xy;vec2 q=fc-uM.xy;float an=atan(q.y,q.x);' +
  'float w=vn(q/(uM.z*.55)+uT*.5)*.6+vn(q/(uM.z*.22)-uT*.9)*.4;' +
  'float rr=uM.z*(.55+.9*w)*(1.+.28*sin(an*3.+uT*1.3));float m=smoothstep(rr,rr*.2,length(q))*uAmt;' +
  'vec3 c0=samp(fc);float l=dot(c0,vec3(.299,.587,.114));l=pow(smoothstep(.05,.9,l),.85);' +
  'vec3 col=l>=bayer(fc)?vec3(.804,.769,.729):vec3(.035);' +
  'if(m>.004){float b=max(1.,floor(mix(30.,1.,smoothstep(0.,.8,m))*pr+.5));vec2 cb=floor(fc/b);' +
  'if(m>hs(cb)*.85){col=samp((cb+.5)*b)*.94;}}' +
  'gl_FragColor=vec4(col,1.);}'

function usePortraitGL(figRef, imgRef, phRef) {
  useEffect(() => {
    const fig = figRef.current, img = imgRef.current
    if (!fig || !img) return
    if (matchMedia('(hover:none)').matches && phRef.current) phRef.current.textContent = 'Touch to reveal'

    const cv = document.createElement('canvas')
    cv.className = 'mkr-gl'; cv.setAttribute('aria-hidden', 'true')
    const gl = cv.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) return

    const sh = (t, src) => {
      const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o)
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null }
      return o
    }
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS)
    if (!vs || !fs) return
    const pg = gl.createProgram()
    gl.attachShader(pg, vs); gl.attachShader(pg, fs); gl.linkProgram(pg)
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return
    gl.useProgram(pg)
    const bf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, bf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const al = gl.getAttribLocation(pg, 'a')
    gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0)
    const u = {}
    ;['tx', 'res', 'uS', 'uO', 'uM', 'uAmt', 'uT', 'cell', 'pr'].forEach((n) => { u[n] = gl.getUniformLocation(pg, n) })

    const im = new Image()
    let IA = 1, W = 1, Hh = 1, PR = 1, tx = -1e4, ty = -1e4, cx = -1e4, cy = -1e4
    let tAmt = 0, amt = 0, act = false, vis = true, lt = 0, T = 0, dead = false
    const cleanups = []

    const draw = () => {
      gl.uniform3f(u.uM, cx, cy, Math.max(W, Hh) * 0.2)
      gl.uniform1f(u.uAmt, amt); gl.uniform1f(u.uT, T)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const layout = () => {
      const r = fig.getBoundingClientRect()
      PR = Math.min(devicePixelRatio || 1, 2)
      W = Math.max(2, Math.round(r.width * PR)); Hh = Math.max(2, Math.round(r.height * PR))
      cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh)
      const ar = W / Hh
      let sx = 1, sy = 1, ox = 0, oy = 0
      if (ar < IA) { sx = ar / IA; ox = (1 - sx) * 0.5 } else { sy = IA / ar; oy = (1 - sy) * 0.72 }
      gl.uniform2f(u.res, W, Hh); gl.uniform2f(u.uS, sx, sy); gl.uniform2f(u.uO, ox, oy)
      gl.uniform1f(u.cell, 2.1 * PR); gl.uniform1f(u.pr, PR)
      draw()
    }
    const tick = (now) => {
      if (dead || !act || !vis) { act = false; return }
      requestAnimationFrame(tick)
      if (amt > 0.03 && now - lt < 33) return
      lt = now; T = now / 1000
      cx += (tx - cx) * 0.3; cy += (ty - cy) * 0.3; amt += (tAmt - amt) * 0.14
      draw()
      if (tAmt === 0 && amt < 0.004) { amt = 0; draw(); act = false }
    }
    const wake = () => { if (!act) { act = true; requestAnimationFrame(tick) } }
    const pt = (e) => {
      const r = fig.getBoundingClientRect()
      tx = (e.clientX - r.left) * PR; ty = (r.bottom - e.clientY) * PR
      if (tAmt === 0 && amt < 0.02) { cx = tx; cy = ty }
      tAmt = 1; fig.classList.add('seen'); wake()
    }
    const out = () => { tAmt = 0; wake() }
    fig.addEventListener('pointermove', pt); fig.addEventListener('pointerdown', pt)
    fig.addEventListener('pointerleave', out); fig.addEventListener('pointercancel', out)

    im.onload = () => {
      if (dead) return
      IA = im.naturalWidth / im.naturalHeight
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.uniform1i(u.tx, 0)
      fig.insertBefore(cv, fig.firstChild.nextSibling)
      fig.classList.add('gl')
      layout()
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(layout); ro.observe(fig); cleanups.push(() => ro.disconnect())
      } else { addEventListener('resize', layout); cleanups.push(() => removeEventListener('resize', layout)) }
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) draw() })
        io.observe(fig); cleanups.push(() => io.disconnect())
      }
    }
    im.src = img.src

    return () => {
      dead = true
      fig.removeEventListener('pointermove', pt); fig.removeEventListener('pointerdown', pt)
      fig.removeEventListener('pointerleave', out); fig.removeEventListener('pointercancel', out)
      cleanups.forEach((f) => f())
      cv.remove(); fig.classList.remove('gl')
    }
  }, [figRef, imgRef, phRef])
}

export default function Maker() {
  const fig = useRef(null), img = useRef(null), ph = useRef(null)
  usePortraitGL(fig, img, ph)

  return (
    <section className="sec" id="maker">
      <div className="wrap">
        <div className="sl"><i>01</i><span className="lab">About me</span><u></u><s>ਸ</s></div>
        <div className="mkr">
          <figure className="mkr-fig tk rv" ref={fig}>
            <i></i>
            <img className="mkr-img" ref={img} src={portrait} alt="Samay Kumar" width="460" height="460" decoding="async" />
            <span className="ph" id="mph" ref={ph}>Hover to reveal</span>
          </figure>
          <div className="mkr-copy rv">
            <p>I’m a <strong>student and builder</strong>, focused on <strong>cloud, infrastructure, Linux, and DevOps</strong>. Started writing code in 2022, and I’m still creating bugs with style.</p>
            <p>I come from a <strong>full-stack web development</strong> background, and I’ve gradually moved from building software to understanding <strong>where it runs, how it’s deployed, and what keeps it running</strong>.</p>
            <p>I enjoy <strong>Linux, self-hosting, containers, networking, servers, and automation</strong>, mostly by breaking things, fixing them, and rebuilding them better.</p>
            <p>Currently diving deeper into <strong>AWS, Docker, CI/CD, Terraform, Kubernetes, and observability</strong>.</p>
            <div className="mkr-more">
              <div>
                <span className="lab">A few other projects</span>
                <a href="https://github.com/samay15jan/Sparklines"><b>Sparklines</b><span>A Music Streaming Platform with a Terminal Interface.</span></a>
                <a href="https://github.com/samay15jan/VPNLens"><b>VPNLens</b><span>Sets up VPNs and runs repeatable speed tests.</span></a>
                <a href="https://github.com/samay15jan/HeimOS"><b>HeimOS</b><span>A quick Arch Linux installer with a light desktop.</span></a>
              </div>
              <div className="mkr-hi">
                <span className="lab">Find me</span>
                <a href="https://github.com/samay15jan">GitHub</a>
                <a href="https://www.youtube.com/@samay15jan">YouTube</a>
                <a href="https://dev.to/samay15jan/">dev.to</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
