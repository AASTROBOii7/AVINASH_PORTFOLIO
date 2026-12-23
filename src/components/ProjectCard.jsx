import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import Reveal from './Reveal.jsx'

const spring = { stiffness: 180, damping: 22, mass: 0.6 }

/** A glass card that leans toward the pointer, with its demo floating above it. */
export default function ProjectCard({ title, children, stack, demo, wide = false }) {
  const reduced = useReducedMotion()
  const rotateX = useSpring(useMotionValue(0), spring)
  const rotateY = useSpring(useMotionValue(0), spring)

  const lean = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const strength = wide ? 2.5 : 4.5
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 2 * strength)
    rotateX.set((0.5 - (e.clientY - box.top) / box.height) * 2 * strength)
  }
  const rest = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    // The wrapper holds still and takes the pointer, so the lean never feeds back into itself.
    <Reveal className={wide ? 'card-slot card-slot-wide' : 'card-slot'} onPointerMove={lean} onPointerLeave={rest}>
      <motion.article className="card project" style={{ rotateX, rotateY, transformPerspective: 1100 }}>
        <div className="card-demo">{demo}</div>
        <div className="card-copy">
          <h3>{title}</h3>
          {children}
          <ul className="stack" aria-label="Built with">
            {stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </motion.article>
    </Reveal>
  )
}
