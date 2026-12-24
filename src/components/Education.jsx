import { education } from '../data/site.js'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Education() {
  return (
    <section className="section wrap" id="education">
      <SectionHead index="02" label="Education" title="Two institutes, side by side" accent="side by side" />
      <div className="grid-2">
        {education.map(({ degree, school, short, note }, i) => (
          <Reveal key={short} className="card-slot" onPointerMove={spotlight} delay={i * 0.1}>
            <article className="card degree">
              <p className="pill">{short}</p>
              <div>
                <h3>{degree}</h3>
                <p>{school}</p>
                {note && <p className="muted">{note}</p>}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
