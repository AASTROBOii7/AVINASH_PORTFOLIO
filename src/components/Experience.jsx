import { experience } from '../data/site.js'
import Reveal from './Reveal.jsx'

export default function Experience() {
  const { org, short, program, role, dates, tracks } = experience
  return (
    <section className="section wrap" id="experience">
      <Reveal><h2>Experience and credentials</h2></Reveal>
      <Reveal className="job" delay={0.1}>
        <div className="job-meta">
          <h3>{program}</h3>
          <p>{org} ({short})</p>
          <p className="job-role">{role}, {dates}</p>
        </div>
        <div>
          <p className="job-intro">Trained in three areas:</p>
          <ul className="tracks">
            {tracks.map((track) => <li key={track}>{track}</li>)}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
