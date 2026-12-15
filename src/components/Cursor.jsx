import { useEffect } from 'react'
import { RM } from '../lib/env.js'

export default function Cursor() {
  useEffect(() => {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return
    const H = document.documentElement
    const d = document.createElement('div'), r = document.createElement('div')
    d.className = 'cur-dot'; r.className = 'cur-ring'
    d.setAttribute('aria-hidden', 'true'); r.setAttribute('aria-hidden', 'true')
    document.body.appendChild(d); document.body.appendChild(r)
    let x = -100, y = -100, rx = -100, ry = -100, on = false, run = false
    const k = RM ? 1 : 0.18
    const loop = () => {
      rx += (x - rx) * k; ry += (y - ry) * k
      d.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      r.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)'
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.2) requestAnimationFrame(loop)
      else run = false
    }
    const move = (e) => {
      if (e.pointerType === 'touch') return
      x = e.clientX; y = e.clientY
      if (!on) { on = true; rx = x; ry = y; H.classList.add('cur-on') }
      if (!run) { run = true; requestAnimationFrame(loop) }
      const hot = !!(e.target.closest && e.target.closest('a,button,summary,.th,.frame,[role=button]'))
      r.classList.toggle('hot', hot)
    }
    const down = () => r.classList.add('dn')
    const up = () => r.classList.remove('dn')
    const leave = () => { on = false; H.classList.remove('cur-on') }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', down)
    addEventListener('pointerup', up)
    H.addEventListener('mouseleave', leave)
    return () => {
      removeEventListener('pointermove', move); removeEventListener('pointerdown', down)
      removeEventListener('pointerup', up); H.removeEventListener('mouseleave', leave)
      d.remove(); r.remove(); H.classList.remove('cur-on')
    }
  }, [])
  return null
}
