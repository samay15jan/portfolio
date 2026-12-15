import { useEffect, useRef } from 'react'

function decodeMesh(mesh, scale, yOffset) {
  const raw = atob(mesh.b)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  const quantized = new Uint16Array(bytes.buffer, 0, mesh.nv * 3)
  const colors = new Uint8Array(bytes.buffer, mesh.co, mesh.nv * 3)
  const vertices = new Float32Array(mesh.nv * 6)
  let minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity

  for (let i = 0; i < mesh.nv; i++) {
    const x = (mesh.min[0] + quantized[i * 3] / 65535 * mesh.size[0]) * scale
    const y = (mesh.min[1] + quantized[i * 3 + 1] / 65535 * mesh.size[1]) * scale + yOffset
    const z = (mesh.min[2] + quantized[i * 3 + 2] / 65535 * mesh.size[2]) * scale
    const offset = i * 6
    vertices[offset] = x
    vertices[offset + 1] = y
    vertices[offset + 2] = z
    vertices[offset + 3] = Math.min(255, Math.round(colors[i * 3] * 0.8 + 45))
    vertices[offset + 4] = Math.min(255, Math.round(colors[i * 3 + 1] * 0.8 + 45))
    vertices[offset + 5] = Math.min(255, Math.round(colors[i * 3 + 2] * 0.8 + 45))
    minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z)
  }
  return { vertices, bounds: { minY, maxY, minZ, maxZ } }
}

function makePoints(models, targetCount = 6000) {
  const plant = decodeMesh(models.plant, 2, 0)
  const rock = decodeMesh(models.rock, 1.8, -2)
  const meshes = [plant, rock]
  const total = plant.vertices.length / 6 + rock.vertices.length / 6
  const stride = Math.max(1, Math.ceil(total / targetCount))
  const bounds = meshes.map((mesh) => mesh.bounds)
  const centerY = (Math.min(...bounds.map((b) => b.minY)) + Math.max(...bounds.map((b) => b.maxY))) / 2
  const centerZ = (Math.min(...bounds.map((b) => b.minZ)) + Math.max(...bounds.map((b) => b.maxZ))) / 2
  const points = []
  let index = 0

  for (const mesh of meshes) {
    const { vertices } = mesh
    for (let i = 0; i < vertices.length; i += 6, index++) {
      if (index % stride !== 0) continue
      points.push(
        vertices[i], vertices[i + 1] - centerY, vertices[i + 2] - centerZ,
        vertices[i + 3], vertices[i + 4], vertices[i + 5],
      )
    }
  }
  return new Float32Array(points)
}

export default function Boot({ onStartName }) {
  const root = useRef(null), canvasRef = useRef(null), bn = useRef(null), bb = useRef(null), bl = useRef(null)

  useEffect(() => {
    const H = document.documentElement
    if (!H.hasAttribute('data-boot')) { onStartName(); return }
    try { history.scrollRestoration = 'manual' } catch (e) {}
    scrollTo(0, 0)

    const canvas = canvasRef.current
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) { H.setAttribute('data-boot', 'done'); onStartName(); return }
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now(), DUR = 900
    let ready = false, skip = false, phase = 'load', hold = null, raf = 0, modelRaf = 0, dead = false
    let points = null, cw = 0, ch = 0, modelStart = 0, lastDraw = 0
    let isMobile = matchMedia('(max-width: 640px)').matches
    const timers = []
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id }
    const set = (x) => { phase = x; H.setAttribute('data-boot', x) }

    const resizeCanvas = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5)
      cw = innerWidth; ch = innerHeight
      isMobile = matchMedia('(max-width: 640px)').matches
      canvas.width = Math.round(cw * ratio); canvas.height = Math.round(ch * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (points && reducedMotion) drawModel(0)
    }
    const drawModel = (time) => {
      if (!points || dead || !cw || !ch) return
      const angle = reducedMotion ? 0 : time * 0.00095
      const cos = Math.cos(angle), sin = Math.sin(angle)
      const scale = Math.min(cw, ch) * (isMobile ? 0.14 : 0.09)
      context.clearRect(0, 0, cw, ch)
      for (let i = 0; i < points.length; i += 6) {
        const x = points[i], y = points[i + 1], z = points[i + 2]
        const rx = x * cos + z * sin, rz = z * cos - x * sin
        const perspective = 4 / (4 - rz)
        const dot = Math.max(1, 1.5 * perspective)
        context.fillStyle = `rgb(${points[i + 3]},${points[i + 4]},${points[i + 5]})`
        context.fillRect(cw / 2 + rx * scale * perspective * 0.9, ch * 0.44 - y * scale * perspective * 0.9, dot, dot)
      }
    }
    const animateModel = (time) => {
      if (dead) return
      if (!document.hidden && time - lastDraw >= 33) { lastDraw = time; drawModel(time - modelStart) }
      modelRaf = requestAnimationFrame(animateModel)
    }

    resizeCanvas()
    addEventListener('resize', resizeCanvas, { passive: true })
    const modelPromise = fetch('/models.json')
      .then((r) => { if (!r.ok) throw new Error('Could not load models'); return r.json() })
      .then((models) => {
        if (dead) return
        points = makePoints(models, isMobile ? 2800 : 6000)
        modelStart = performance.now()
        if (reducedMotion) drawModel(0)
        else modelRaf = requestAnimationFrame(animateModel)
      })
      .catch(() => {})

    modelPromise.then(() => { ready = true })
    later(() => { ready = true }, 1800)

    const toMove = () => {
      if (phase !== 'plant') return
      clearTimeout(hold); set('move'); onStartName(); later(() => set('done'), 700)
    }
    const toPlant = () => { if (phase !== 'load') return; set('plant'); hold = later(toMove, 450) }

    const frame = (now) => {
      if (dead) return
      const t = Math.min((now - t0) / DUR, 1), e = 1 - Math.pow(1 - t, 2.4)
      const p = skip ? 100 : ready ? e * 100 : Math.min(e * 100, 90)
      const n = Math.min(100, Math.round(p))
      bn.current.textContent = ('00' + n).slice(-3)
      bb.current.style.transform = 'scaleX(' + n / 100 + ')'
      if (n >= 100) { later(toPlant, skip ? 0 : 150); return }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const sk = () => { if (phase === 'load') skip = true; else toMove() }
    const key = (e) => {
      if (phase !== 'done' && phase !== 'move' && (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ')) {
        e.preventDefault(); sk()
      }
    }
    const el = root.current
    el.addEventListener('click', sk)
    addEventListener('keydown', key)
    later(() => {
      if (phase !== 'done') { clearTimeout(hold); if (phase !== 'move') onStartName(); set('done') }
    }, 8000)

    return () => {
      dead = true; cancelAnimationFrame(raf); cancelAnimationFrame(modelRaf); timers.forEach(clearTimeout)
      removeEventListener('resize', resizeCanvas); el.removeEventListener('click', sk); removeEventListener('keydown', key)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="boot" id="boot" role="status" aria-label="Loading" ref={root}>
      <canvas className="boot-model" ref={canvasRef} aria-hidden="true" />
      <div className="boot-c">
        <div className="boot-n"><b ref={bn}>000</b></div>
        <div className="boot-bar"><i ref={bb}></i></div>
        <span className="lab boot-l" ref={bl}>LOADING 3D MODEL · CLICK TO SKIP</span>
      </div>
    </div>
  )
}
