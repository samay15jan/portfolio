import { useEffect, useState } from 'react'

const ITEMS = [
  ['top', 'Cover'], ['work', 'Work'], ['stack', 'Stack'], ['writing', 'Writing'],
  ['maker', 'About me'], ['faq', 'Questions'], ['hi', 'Say hi'],
]

export default function Rail() {
  const [active, setActive] = useState('top')
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const so = new IntersectionObserver(
      (entries) => entries.forEach((x) => { if (x.isIntersecting) setActive(x.target.id) }),
      { rootMargin: '-40% 0px -55% 0px' }
    )
    document.querySelectorAll('main>section,#top').forEach((s) => so.observe(s))
    return () => so.disconnect()
  }, [])
  return (
    <nav className="rail" aria-label="Section index">
      {ITEMS.map(([id, label]) => (
        <a key={id} href={'#' + id} className={active === id ? 'on' : undefined} aria-label={label} />
      ))}
    </nav>
  )
}
