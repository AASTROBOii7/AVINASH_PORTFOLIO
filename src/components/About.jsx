import { ArrowRight, CircuitBoard, Compass, MapPin, Rocket, Users } from 'lucide-react'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'
import { AboutLine } from './SectionArt.jsx'
import SectionHead from './SectionHead.jsx'

const highlights = [
  { Icon: MapPin, label: 'Based in', value: 'Bengaluru, India' },
  { Icon: Compass, label: 'Mindset', value: 'Lifelong Learner & Explorer' },
  { Icon: CircuitBoard, label: 'Craft', value: 'Electronics & Building Things' },
  { Icon: Users, label: 'Energy', value: 'People-First & Interactive' },
]

export default function About({ onKnowMore }) {
  return (
    <section className="section wrap about" id="about">
      <AboutLine />
      <SectionHead index="01" label="About me" title="A bit about me" accent="about me">
        <p>
          Originally from Bengaluru, I’m someone who loves exploring, whether that means traveling to new places across
          India, diving into unfamiliar subjects, or picking up a brand-new hobby just to see where it leads.
        </p>
        <p>
          At heart, I’m a builder who genuinely enjoys electronics and turning ideas into real, working things. Between
          tinkering with circuits, coding and exploring space and design, I thrive when I’m learning something new and
          figuring out how it fits together.
        </p>
        <p>
          Beyond the screen and workbench, I love meeting new people, swapping ideas and bringing teams together.
          Through campus clubs, councils and collaborative projects, I’ve grown comfortable stepping into leadership
          roles and keeping things organized, energized and moving forward.
        </p>
      </SectionHead>
      <div className="highlights">
        {highlights.map(({ Icon, label, value }, i) => (
          <Reveal key={label} className="card-slot" onPointerMove={spotlight} delay={i * 0.08}>
            <div className="card highlight">
              <Icon size={20} aria-hidden="true" />
              <div>
                <p className="muted">{label}</p>
                <p>{value}</p>
              </div>
            </div>
          </Reveal>
        ))}
        <Reveal className="about-cta" delay={highlights.length * 0.08}>
          <a className="button" id="know-me-better" href="#/travel" onClick={onKnowMore}>
            <Rocket className="cta-rocket" size={19} aria-hidden="true" />
            Know Me Better
            <ArrowRight className="cta-arrow" size={18} aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
