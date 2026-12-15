import { useEffect } from 'react'

/* scroll reveal: every direct child of a section/footer .wrap fades up once when it enters the viewport */
export default function useReveal() {
  useEffect(() => {
    document.querySelectorAll('main>section .wrap>*, footer .wrap>*').forEach((el) => {
      if (el.classList.contains('rv') || el.querySelector('.rv')) return
      el.classList.add('rv')
    })
    const els = document.querySelectorAll('.rv')
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((x) => {
        if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) }
      }),
      { threshold: 0.1 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}
