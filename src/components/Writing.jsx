import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const README_URL = 'https://raw.githubusercontent.com/samay15jan/samay15jan/main/README.md'
const DEVTO_API_URL = 'https://dev.to/api/articles?username=samay15jan&per_page=100'
const START = '<!-- BLOG-POST-LIST:START -->'
const END = '<!-- BLOG-POST-LIST:END -->'
const POS = [['30%', '60%'], ['70%', '40%'], ['50%', '70%'], ['35%', '35%'], ['65%', '62%']]

function parsePosts(readme) {
  const start = readme.indexOf(START)
  const end = readme.indexOf(END)
  if (start < 0 || end < start) return []

  const decode = document.createElement('textarea')
  return readme.slice(start + START.length, end).split(/\r?\n/).flatMap((line) => {
    const match = line.match(/^\s*-\s+\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/)
    if (!match) return []
    let href
    try {
      href = new URL(match[2])
      if (href.protocol !== 'https:') return []
    } catch { return [] }
    decode.innerHTML = match[1]
    return [{ href: href.href, title: decode.value, source: href.hostname.replace(/^www\./, '') }]
  })
}

function normalizeUrl(value) {
  try {
    const url = new URL(value)
    return (url.origin + url.pathname).replace(/\/$/, '').toLowerCase()
  } catch { return '' }
}

export default function Writing() {
  const pk = useRef(null)
  const hoveredPost = useRef(null)
  const [previewImage, setPreviewImage] = useState('')
  const [posts, setPosts] = useState([])
  const [feedMessage, setFeedMessage] = useState('Loading posts from the README…')
  const canHover = () => matchMedia('(hover:hover)').matches

  useEffect(() => {
    const controller = new AbortController()
    fetch(README_URL, { signal: controller.signal, cache: 'no-cache' })
      .then((response) => {
        if (!response.ok) throw new Error('README request failed')
        return response.text()
      })
      .then((readme) => {
        const latest = parsePosts(readme)
        setPosts(latest)
        setFeedMessage(latest.length ? '' : 'No blog posts found in the README list.')
        if (!latest.length) return

        fetch(DEVTO_API_URL, { signal: controller.signal, cache: 'no-cache' })
          .then((response) => { if (!response.ok) throw new Error('DEV.to request failed'); return response.json() })
          .then((articles) => {
            const images = new Map()
            for (const article of articles) {
              const image = article.cover_image || article.main_image || article.social_image
              const url = article.url || article.canonical_url
              if (url && image && /^https:\/\//i.test(image)) images.set(normalizeUrl(url), image)
              if (article.canonical_url && image && /^https:\/\//i.test(image)) images.set(normalizeUrl(article.canonical_url), image)
            }
            setPosts((current) => current.map((post) => ({ ...post, image: images.get(normalizeUrl(post.href)) || '' })))
            const activeImage = images.get(normalizeUrl(hoveredPost.current || ''))
            if (activeImage) setPreviewImage(activeImage)
          })
          .catch((error) => { if (error.name !== 'AbortError') console.warn('Could not load article covers', error) })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setFeedMessage('Could not load blog posts from the README.')
      })
    return () => controller.abort()
  }, [])

  const enter = (post, k) => {
    const el = pk.current
    if (!el || !canHover()) return
    hoveredPost.current = post.href
    setPreviewImage(post.image || '')
    const p = POS[k % POS.length]
    const art = el.querySelector('.art')
    art.style.setProperty('--x', p[0]); art.style.setProperty('--y', p[1])
    el.classList.add('on')
  }
  const move = (e) => {
    const el = pk.current
    if (!el || !canHover()) return
    const x = Math.min(e.clientX + 28, innerWidth - 320)
    const y = Math.min(Math.max(e.clientY - 90, 70), innerHeight - 200)
    el.style.transform = 'translate(' + x + 'px,' + y + 'px)'
  }
  const leave = () => { hoveredPost.current = null; pk.current && pk.current.classList.remove('on') }

  return (
    <>
      <section className="sec" id="writing">
        <div className="wrap narrow">
          <div className="sl"><i>04</i><span className="lab">Writing and video</span><u></u><s>ਯ</s></div>
          <h2 className="rv">What I’ve been writing.</h2>
          <p className="lede rv">I write about the things I build and learn.</p>
          <div className="rows rv" style={{ marginTop: '40px' }}>
            {posts.length ? posts.map((post, k) => (
              <a key={post.href} href={post.href} target="_blank" rel="noreferrer" onMouseEnter={() => enter(post, k)} onMouseMove={move} onMouseLeave={leave}>
                <span className="lab">{post.source}</span>
                <b>{post.title}</b>
                <span className="lab">Read post ↗</span>
              </a>
            )) : <p className="lab" role="status">{feedMessage}</p>}
          </div>
          <div className="cta" style={{ marginTop: '26px' }}>
            <a className="btn" href="https://medium.com/@samay15jan">Medium</a>
            <a className="btn" href="https://dev.to/samay15jan/">dev.to</a>
            <a className="btn" href="https://blog.samay15jan.com/">Blog</a>
          </div>
        </div>
      </section>
      {/* fixed-position hover preview; portalled so scroll-reveal transforms can't offset it */}
      {createPortal(
        <div className={'pk' + (previewImage ? ' has-image' : '')} id="pk" aria-hidden="true" ref={pk}>{previewImage && <img className="pk-img" src={previewImage} alt="" onError={() => setPreviewImage('')} />}<div className="art"></div><span>{previewImage ? 'ARTICLE COVER' : 'COVER IMAGE UNAVAILABLE'}</span></div>,
        document.body
      )}
    </>
  )
}
