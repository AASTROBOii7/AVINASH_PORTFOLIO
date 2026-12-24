import { experience } from '../data/site.js'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Experience() {
  return (
    <section className="section wrap" id="experience">
      <SectionHead index="04" label="Experience" title="Internships and Jobs" accent="Jobs" />
      <ol className="timeline">
        {experience.map(({ org, type, total, roles }) => (
          <li key={org}>
            <p className="timeline-date">
              <span>{type}</span>
              {total && <span>{total}</span>}
            </p>
            <Reveal className="card-slot" onPointerMove={spotlight}>
              <article className="card job">
                <h3>{org}</h3>
                <ol className="roles">
                  {roles.map(({ title, dates, length, status }) => (
                    <li key={title} data-status={status}>
                      <div>
                        <h4>{title}</h4>
                        <p className="num">{dates} <span>({length})</span></p>
                      </div>
                      {status && <p className="pill">{status}</p>}
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
