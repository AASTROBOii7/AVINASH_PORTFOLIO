import { motion } from 'framer-motion'
import { name } from '../data/site.js'
import FlowField from './FlowField.jsx'
import WingFormulas from './WingFormulas.jsx'

const EASE = [0.22, 1, 0.36, 1]

/** Settles up into place like drying ink, in turn, once the aperture is open wide enough to see it. */
const ink = (revealed, turn) => ({
  initial: false,
  animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
  transition: revealed ? { duration: 0.9, delay: 0.45 + turn * 0.09, ease: EASE } : { duration: 0 },
})

export default function Hero({ revealed }) {
  return (
    <section className="hero" id="top">
      {/* Settles toward the viewer while the aperture opens, finishing the fall. */}
      <motion.div
        className="hero-stage"
        initial={false}
        animate={{ scale: revealed ? 1 : 1.06 }}
        transition={revealed ? { duration: 1.7, ease: EASE } : { duration: 0 }}
      >
        <FlowField active={revealed} />
        <WingFormulas />
        <div className="hero-copy wrap">
          <motion.p className="eyebrow" {...ink(revealed, 0)}>B.Tech ECE · Data Science · IIIT Kota</motion.p>
          <h1 aria-label={name.join(' ')}>
            {name.map((word, i) => <motion.span key={word} className={i === name.length - 1 ? 'accent' : undefined} aria-hidden="true" {...ink(revealed, i + 1)}>{word}</motion.span>)}
          </h1>
          <motion.p {...ink(revealed, name.length + 1)}>
            I study Electronics and Communication Engineering with a touch of Data Science, driven by
            a curiosity for space, music, zoology, botany and art. I'm a jack of all trades, because
            mastering just one isn't always better than knowing a little of everything.
          </motion.p>
          <motion.div className="actions" {...ink(revealed, name.length + 2)}>
            <a className="button button-primary" href="#projects">View work</a>
            <a className="button" href="#contact">Contact me</a>
          </motion.div>
        </div>
        <a className="scroll-cue" href="#about"><span>Scroll to explore ↓</span></a>
      </motion.div>
    </section>
  )
}
