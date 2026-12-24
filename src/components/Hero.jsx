import { motion } from 'framer-motion'
import { name } from '../data/site.js'
import FlowField from './FlowField.jsx'
import WingFormulas from './WingFormulas.jsx'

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
        <WingFormulas />
        <div className="hero-copy wrap">
          <h1 aria-label={name.join(' ')}>
            {name.map((word, i) => <span key={word} className={i === name.length - 1 ? 'accent' : undefined} aria-hidden="true">{word}</span>)}
          </h1>
          <p>
            I study Electronics and Communication Engineering with a touch of Data Science, driven by
            a curiosity for space, music, zoology, botany, and art. I'm a jack of all trades, because
            mastering just one isn't always better than knowing a little of everything.
          </p>
          <div className="actions">
            <a className="button button-primary" href="#projects">View work</a>
            <a className="button" href="#contact">Contact me</a>
          </div>
        </div>
        <a className="scroll-cue" href="#about" aria-label="Scroll to About" />
      </motion.div>
    </section>
  )
}
