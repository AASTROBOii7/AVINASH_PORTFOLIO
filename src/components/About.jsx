import { focus } from '../data/site.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function About() {
  return (
    <section className="section wrap about" id="about">
      <SectionHead label="About" title="From the signal on the wire to the app in your hand">
        <p>
          I’m a student at IIIT Kota and IIT Madras. My focus is electronics and communication engineering, and I like
          following an idea all the way through: the physics, the code that models it, and the
          product people end up using.
        </p>
      </SectionHead>
      <Reveal delay={0.1}>
        <dl className="focus">
          {focus.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
