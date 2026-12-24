import { motion } from 'framer-motion'

const HALF = <span className="half">½</span>
const CL = <>C<sub>L</sub></>
const CD = <>C<sub>D</sub></>

// Each id has its own spot around the wing in index.css.
const formulas = [
  { id: 'lift', body: <>L = {HALF} ρ v² S {CL}</> },
  { id: 'bernoulli', body: <>P + {HALF} ρ v² + ρgh = const</> },
  { id: 'reynolds', body: <>Re = (ρ v L) / μ</> },
  { id: 'drag', body: <>D = {HALF} ρ v² S {CD}</> },
  { id: 'aspect', body: <>AR = b² / S</> },
  { id: 'ratio', body: <>L/D = {CL} / {CD}</> },
]

/** Faint aerodynamics notes framing the wing. Decorative only. */
export default function WingFormulas() {
  return (
    <div className="formulas" aria-hidden="true">
      {formulas.map(({ id, body }, i) => (
        <motion.span
          key={id}
          className={`formula formula-${id}`}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 8 + i, repeat: Infinity, ease: 'easeInOut' }}
        >
          {body}
        </motion.span>
      ))}
    </div>
  )
}
