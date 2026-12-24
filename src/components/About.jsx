import { focus } from '../data/site.js'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

export default function About() {
  return (
    <section className="section wrap about" id="about">
      <SectionHead index="01" label="About" title="From the signal on the wire to the app in your hand" accent="signal on the wire">
        <p>
          I’m a student at IIIT Kota and IIT Madras. My focus is electronics and communication engineering, and I like
          following an idea all the way through: the physics, the code that models it, and the
          product people end up using.
        </p>
      </SectionHead>
      <dl className="focus">
        {focus.map(({ title, text }, i) => (
          <Reveal key={title} delay={i * 0.08}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}
