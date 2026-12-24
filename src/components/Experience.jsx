import { experience } from '../data/site.js'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Experience() {
  return (
    <section className="section wrap" id="experience">
      <SectionHead index="04" label="Internships & Jobs" title="Internships in space and defence technology" accent="space and defence" />
      <ol className="timeline">
        {experience.map(({ title, org, role, dates, text, topics }, i) => (
          <li key={org} data-present={/present/i.test(dates ?? '')}>
            {dates && <p className="timeline-date">{dates}</p>}
            <Reveal className="card-slot" onPointerMove={spotlight} delay={i * 0.12}>
              <article className="card job">
                <header>
                  <div>
                    <h3>{title}</h3>
                    <p>{org}</p>
                  </div>
                  {role && <p className="pill">{role}</p>}
                </header>
                <p className="muted">{text}</p>
                {topics && (
                  <ul className="topics">
                    {topics.map((topic) => <li key={topic}>{topic}</li>)}
                  </ul>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
