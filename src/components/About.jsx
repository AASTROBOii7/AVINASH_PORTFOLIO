import { focus } from '../data/site.js'
import Reveal from './Reveal.jsx'

export default function About() {
  return (
    <section className="section wrap about" id="about">
      <Reveal>
        <h2>About</h2>
        <p className="lede">
          I’m a student at the Indian Institute of Information Technology Kota. I like following an
          idea all the way through, from the signal on the wire to the app in someone’s hand.
        </p>
      </Reveal>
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
