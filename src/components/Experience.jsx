import { experience } from '../data/site.js'
import { duration, formatRange } from '../lib/dates.js'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Experience() {
  return (
    <section className="section wrap" id="experience">
      <SectionHead index="05" label="Experience" title="Internships and Jobs" accent="Jobs" />
      <ol className="timeline">
        {experience.map(({ org, type, roles }) => (
          <li key={org}>
            <p className="timeline-date">
              <span>{type}</span>
              {roles.length > 1 && <span>{duration(roles.at(-1).start, roles[0].end)}</span>}
            </p>
            <Reveal className="card-slot" onPointerMove={spotlight}>
              <article className="card job">
                <h3>{org}</h3>
                <ol className="roles">
                  {roles.map(({ title, start, end, status = end ? undefined : 'Present' }) => (
                    <li key={title} data-status={status}>
                      <div>
                        <h4>{title}</h4>
                        <p className="num">{formatRange(start, end)} <span>({duration(start, end)})</span></p>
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
