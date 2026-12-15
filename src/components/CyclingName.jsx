import { useEffect, useRef, useState } from 'react'
import { RM } from '../lib/env.js'
import { parts } from '../lib/graphemes.js'

const N = [
  { t: 'Samay Kumar', c: 'en' },
  { t: 'ਸਮਯ ਕੁਮਾਰ', c: 'pa' },
]

/* Cycles English -> Punjabi. `run` bumps when the boot sequence
   releases it (restarts at index 0, then cycles every 3.8s). */
export default function CyclingName({ run, onIndex }) {
  const [k, setK] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const idx = useRef(0)

  useEffect(() => { onIndex && onIndex(k) }, [k, onIndex])

  useEffect(() => {
    idx.current = 0; setK(0); setLeaving(false)
    const timers = []
    const cycle = () => {
      if (RM) { idx.current = (idx.current + 1) % N.length; setK(idx.current); return }
      setLeaving(true)
      timers.push(setTimeout(() => {
        idx.current = (idx.current + 1) % N.length; setK(idx.current); setLeaving(false)
      }, 650))
    }
    const iv = setInterval(cycle, 3800)
    return () => { clearInterval(iv); timers.forEach(clearTimeout) }
  }, [run])

  const n = N[k]
  return (
    <h1 className={'name ' + n.c} id="name" aria-label="Samay Kumar">
      {parts(n.t).map((g, j) => (
        <span
          key={k + '-' + j}
          className={leaving ? 'o' : 'i'}
          style={{ animationDelay: (leaving ? j * 35 : j * 55) + 'ms' }}
        >
          {g === ' ' ? ' ' : g}
        </span>
      ))}
    </h1>
  )
}
