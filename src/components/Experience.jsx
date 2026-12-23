import { experience } from '../data/site.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function Experience() {
  return (
    <section className="section wrap" id="experience">
      <SectionHead label="Experience" title="Internships in space and defence technology" />
      <ol className="timeline">
        {experience.map(({ title, org, role, dates, text, topics }) => (
          <li key={org}>
            {dates && <p className="timeline-date">{dates}</p>}
            <Reveal className="card-slot">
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
