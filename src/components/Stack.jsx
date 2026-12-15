import { STACK } from '../data/stack.js'
import { two } from '../lib/env.js'

export default function Stack() {
  return (
    <section className="sec" id="stack">
      <div className="wrap">
        <div className="sl"><i>02</i><span className="lab">Tools I use</span><u></u><s>ਮ</s></div>
        <div className="lay">
          <div className="dcard tk rv">
            <i></i>
            <span className="lab">00 // My setup</span>
            <span className="v">The tools I use every day</span>
            <span className="g" aria-hidden="true">ਸ</span>
            <div className="bar"></div>
          </div>
          <div className="rv">
            <h2>What I use.</h2>
            <p className="lede">Here are the tools I use to make and run my projects.</p>
            <div className="list" id="list">
              {STACK.map((s, k) => (
                <ul key={s[0]}>
                  <li>
                    <span className="ic">{two(k + 1)}</span>
                    <div>
                      <div className="t">{s[0]}<u></u><span>{s[2]}</span></div>
                      <small>{s[1]}</small>
                    </div>
                  </li>
                </ul>
              ))}
            </div>
            <a className="btn fill" style={{ marginTop: '28px' }} href="https://github.com/samay15jan?tab=repositories">See my projects</a>
          </div>
        </div>
      </div>
    </section>
  )
}
