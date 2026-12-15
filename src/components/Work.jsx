import { useEffect, useRef, useState } from 'react'
import { PROJECTS as P } from '../data/projects.js'
import { two } from '../lib/env.js'
import { imagesFor } from '../lib/projectImages.js'

function Art({ p }) {
  const [bad, setBad] = useState({})
  const imgs = imagesFor(p).filter((src) => !bad[src])
  return (
    <div className={'art' + (imgs.length > 1 ? ' split' : '')} style={{ '--x': p.x, '--y': p.y }}>
      {imgs.map((src) => (
        <img key={src} loading="lazy" src={src} alt={p.t + ' project preview'} onError={() => setBad((b) => ({ ...b, [src]: true }))} />
      ))}
    </div>
  )
}

export default function Work() {
  const [gi, setGi] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const p = P[gi], k = two(gi + 1)

  const pick = (i) => { setGi((i + P.length) % P.length); setFlipped(false) }
  const toggle = () => setFlipped((f) => !f)

  // thumbnails: one scrolling row; keep the active one in view, and allow mouse-drag sliding
  const strip = useRef(null)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })
  useEffect(() => {
    const el = strip.current
    const on = el && el.children[gi]
    if (!on) return
    const target = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2
    el.scrollTo({ left: target, behavior: 'smooth' })
  }, [gi])
  const onDown = (e) => {
    if (e.pointerType !== 'mouse') return
    drag.current = { down: true, x: e.clientX, left: strip.current.scrollLeft, moved: false }
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d.down) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    strip.current.scrollLeft = d.left - dx
  }
  const onUp = () => { drag.current.down = false }

  return (
    <section
      className="sec"
      id="work"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (e.key === 'ArrowLeft') { e.preventDefault(); pick(gi - 1) }
        if (e.key === 'ArrowRight') { e.preventDefault(); pick(gi + 1) }
      }}
    >
      <div className="wrap">
        <div className="sl"><i>02</i><span className="lab">My projects</span><u></u><s>ਸ</s></div>
        <h2 className="rv">Things I’ve built.</h2>
        <p className="lede rv">A few things I’ve made for the web, Linux, and my own servers. Pick one to see more.</p>
        <div style={{ height: '34px' }}></div>

        <div>
        <div
          className={'frame' + (flipped ? ' f' : '')}
          id="frame"
          onClick={(e) => { if (e.target.closest('a')) return; toggle() }}
        >
          <div className="fi">
            <div
              className="face front tk" id="front" tabIndex={0} role="button" aria-label="Show project details"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() } }}
            >
              <i></i>
              <Art p={p} />
              <span className="lab tl">{k} // {p.s}</span>
              <span className="ph">Screenshot placeholder</span>
              <div className="cap1"><h3>{p.t}</h3><p>{p.d}</p></div>
              <button className="btn flip" aria-label={'Flip ' + p.t + ' for details'}>More ↻</button>
            </div>
            <div className="face back tk" id="back">
              <i></i>
              <div>
                <span className="lab">{k} // {p.s}</span>
                <h3>{p.t}</h3>
                <p>{p.what}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <dl>
                  <div><dt className="lab">Why</dt><dd>{p.why}</dd></div>
                  <div><dt className="lab">Built with</dt><dd>{p.st}</dd></div>
                  <div><dt className="lab">Highlights</dt><dd className="mk">{p.hi}</dd></div>
                </dl>
                <div className="links">
                  {p.l.map((x) => <a key={x[1]} className="btn" href={x[1]}>{x[0]}</a>)}
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>

        <div className="gcap">
          <div><span className="lab" id="cl">{k} // {p.t}</span><p id="cd">{p.s}. {p.d}</p></div>
          <div className="r">
            <span id="cn">{gi + 1} / {P.length}</span>
            <button className="sq" id="prev" aria-label="Previous" onClick={() => pick(gi - 1)}>&lt;</button>
            <button className="sq" id="next" aria-label="Next" onClick={() => pick(gi + 1)}>&gt;</button>
          </div>
        </div>

        <div
          className="thumbs" id="thumbs" ref={strip}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
        >
          {P.map((q, j) => (
            <button key={q.t} className={'th' + (j === gi ? ' on' : '')} aria-label={q.t} onClick={() => { if (drag.current.moved) { drag.current.moved = false; return } pick(j) }}>
              <Art p={q} /><em>{two(j + 1)}</em>
            </button>
          ))}
        </div>

        <div className="showrow"><b>See all my projects</b><span>github.com/samay15jan</span></div>
      </div>
    </section>
  )
}
