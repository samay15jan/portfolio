import { useEffect, useRef, useState } from 'react'
import CyclingName from './CyclingName.jsx'

const RESUME_URL = '/samay_kumar_resume.pdf'

const LASTFM =
  'https://lastfm-recently-played.jeffreyca.workers.dev/svg?user=samay15jan&count=1&width=360&radius=0&art=0&header=0&time=0&logo=0&avatar=0&bg_color=0a0a0a&text_color=cfc6bc&artist_color=ccc3ba&meta_color=9c958e&accent_color=b25430&loved_color=b25430&logo_color=b25430'

export default function Hero({ nameRun }) {
  const [lang, setLang] = useState(0)
  const [lfOff, setLfOff] = useState(false)
  const [Scene, setScene] = useState(null)
  const img = useRef(null)
  const resumeDialog = useRef(null)

  // Load the Three.js scene only on laptop-sized screens.
  useEffect(() => {
    const laptop = window.matchMedia('(min-width: 1024px)')
    let active = true

    const loadScene = async () => {
      const isLaptop = laptop.matches
      try {
        if (!isLaptop) return
        const module = await import('./Scene3D.jsx')
        if (active && laptop.matches) setScene(() => module.default)
      } catch (error) {
        console.warn('Could not load 3D scene', error)
      }
    }

    const onBreakpointChange = () => {
      if (laptop.matches) loadScene()
      else setScene(null)
    }

    loadScene()
    laptop.addEventListener('change', onBreakpointChange)
    return () => {
      active = false
      laptop.removeEventListener('change', onBreakpointChange)
    }
  }, [])

  // last.fm widget fallback: hide if the image fails / never loads
  useEffect(() => {
    const i = img.current
    if (i && i.complete && i.naturalWidth === 0) setLfOff(true)
    const t = setTimeout(() => { if (i && i.naturalWidth === 0) setLfOff(true) }, 2500)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="hero" id="top">
      <div className="ghost" aria-hidden="true">ਸ</div>
      {Scene && <Scene />}
      <div className="wrap">
        <div className="hcol">
          <div className="eyebrow">
            <span className="glyph" aria-hidden="true">ਸ</span>
            <span className="lab">samay15jan</span>
            <span className="langs" id="langs" aria-hidden="true">
              {[0, 1].map((j) => <i key={j} className={lang === j ? 'on' : undefined}></i>)}
            </span>
          </div>
          <CyclingName run={nameRun} onIndex={setLang} />
          <p className="tagline">learning, unlearning, rebuilding — in public.</p>
          <div className="hgrid">
            <div className="hside">
              <div className="kv">
                <div><span className="lab">Focus</span><u></u><b>Cloud, Linux, and web apps</b><small>Linux, cloud servers, and the tools I use.</small></div>
                <div><span className="lab">Open to</span><u></u><b>Internships and projects</b></div>
              </div>
              <div className="stats">
                <div><b>2022</b><span className="lab">Since</span></div>
                <div className="resume-stat">
                  <button className="resume-open" type="button" onClick={() => resumeDialog.current?.showModal()}>
                    <b>Resume</b><span className="lab">View PDF</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="hmain">
              <div className="cta">
                <a className="btn fill" href="#work">My projects</a>
                <a className="btn" href="https://github.com/samay15jan">GitHub</a>
                <div className="player">
                  <a className={'lf' + (lfOff ? ' off' : '')} id="lf" href="https://www.last.fm/user/samay15jan">
                    <img id="lfimg" ref={img} src={LASTFM} alt="Last.fm recently played" width="360" onError={() => setLfOff(true)} />
                    <span className="fb"><span className="cv"></span><span><b className="mk">Track title</b><small className="mk">Artist</small></span></span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <dialog className="resume-dialog" ref={resumeDialog} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="resume-head">
          <h2>Resume</h2>
          <div className="resume-actions">
            <a className="btn" href={RESUME_URL} download="Samay-Kumar-Resume.pdf">Download PDF</a>
            <button className="sq" type="button" aria-label="Close resume" onClick={() => resumeDialog.current?.close()}>×</button>
          </div>
        </div>
        <iframe src={RESUME_URL + '#view=FitH'} title="Samay Kumar resume" />
      </dialog>
      <div className="scrollhint"></div>
      <div style={{ height: '90px' }}></div>
    </div>
  )
}
