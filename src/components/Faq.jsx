import { FAQ_ITEMS } from '../data/faq.js'

export default function Faq() {
  return (
    <section className="sec" id="faq">
      <div className="wrap narrow">
        <div className="sl"><i>05</i><span className="lab">Common questions</span><u></u><s>ਕ</s></div>
        <h2 className="rv" style={{ marginBottom: '44px' }}>Common questions.</h2>
        <div className="rv">
          {FAQ_ITEMS.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <div className="a">
                {item.answer}
                {item.href && <><br /><a href={item.href}>{item.linkText} →</a></>}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
