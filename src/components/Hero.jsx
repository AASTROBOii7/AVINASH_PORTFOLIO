import { motion } from 'framer-motion'
import { badges, name } from '../data/site.js'
import FlowField from './FlowField.jsx'

export default function Hero({ revealed }) {
  return (
    <section className="hero" id="top">
      {/* Settles toward the viewer while the aperture opens, finishing the fall. */}
      <motion.div
        className="hero-stage"
        initial={false}
        animate={{ scale: revealed ? 1 : 1.16 }}
        transition={revealed ? { duration: 1.7, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
      >
        <FlowField active={revealed} />
        <div className="hero-copy wrap">
          <ul className="badges" aria-label="At a glance">
            {badges.map((badge) => <li key={badge} className="pill">{badge}</li>)}
          </ul>
          <h1 aria-label={name.join(' ')}>
            {name.map((word) => <span key={word} aria-hidden="true">{word}</span>)}
          </h1>
          <p>
            I study electrical engineering, build software systems and explore aerospace
            technology. My favourite problems need all three.
          </p>
          <div className="actions">
            <a className="button button-primary" href="#projects">View work</a>
            <a className="button" href="#contact">Contact me</a>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
