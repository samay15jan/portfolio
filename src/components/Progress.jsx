import { useEffect, useRef } from 'react'

export default function Progress() {
  const ref = useRef(null)
  useEffect(() => {
    const p = ref.current
    const u = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      p.style.transform = 'scaleX(' + (h > 0 ? Math.min(scrollY / h, 1) : 0) + ')'
    }
    addEventListener('scroll', u, { passive: true })
    addEventListener('resize', u)
    u()
    return () => { removeEventListener('scroll', u); removeEventListener('resize', u) }
  }, [])
  return <div className="prog" id="prog" aria-hidden="true" ref={ref} />
}
