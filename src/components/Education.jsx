import { education } from '../data/site.js'
import { spotlight } from '../lib/spotlight.js'
import { PlaneLoop, KotaToMadras } from './EducationArt.jsx'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Education() {
  return (
    <section className="section wrap" id="education">
      <SectionHead index="02" label="Education" title="Two institutes, side by side" accent="side by side" />
      <PlaneLoop />
      <div className="grid-2">
        {education.map(({ degree, field, school, short, years }, i) => (
          <Reveal key={short} className="card-slot" onPointerMove={spotlight} delay={i * 0.1}>
            <article className="card degree">
              <header>
                <p className="pill">{short}</p>
                <p className="muted num">{years}</p>
              </header>
              <h3>{degree}</h3>
              <p className="degree-field">{field}</p>
              <p className="muted">{school}</p>
            </article>
          </Reveal>
        ))}
      </div>
      <KotaToMadras />
    </section>
  )
}
