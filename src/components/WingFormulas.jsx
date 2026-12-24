import { motion } from 'framer-motion'

const Frac = ({ top, under }) => <span className="frac"><span>{top}</span><span>{under}</span></span>
const HALF = <Frac top="1" under="2" />
const CL = <><i>C</i><sub>L</sub></>
const CD = <><i>C</i><sub>D</sub></>

// Loosely scattered: each has its own spot in index.css, and its own tilt, size and faintness.
const formulas = [
  { id: 'lift', tilt: -1.5, size: 1, fade: 0.95, label: 'Lift', body: <><i>L</i> = {HALF} <i>ρv</i>²<i>S</i> {CL}</> },
  { id: 'bernoulli', tilt: 1, size: 0.92, fade: 0.8, label: 'Bernoulli', body: <><i>P</i> + {HALF} <i>ρv</i>² + <i>ρgh</i> = const</> },
  { id: 'reynolds', tilt: -1, size: 1, fade: 1, label: 'Reynolds number', body: <><i>Re</i> = <Frac top={<i>ρvL</i>} under={<i>μ</i>} /></> },
  { id: 'airfoil', tilt: 2, size: 0.9, fade: 0.75, label: 'Thin airfoil', body: <>{CL} = 2π<i>α</i></> },
  { id: 'drag', tilt: 1.5, size: 1.06, fade: 1, label: 'Drag', body: <><i>D</i> = {HALF} <i>ρv</i>²<i>S</i> {CD}</> },
  { id: 'aspect', tilt: -2, size: 0.92, fade: 0.8, label: 'Aspect ratio', body: <><i>AR</i> = <Frac top={<><i>b</i>²</>} under={<i>S</i>} /></> },
  { id: 'circulation', tilt: -1, size: 1, fade: 0.9, label: 'Kutta-Joukowski', body: <><i>L</i>′ = <i>ρv</i>Γ</> },
  { id: 'ratio', tilt: 2, size: 0.9, fade: 0.7, label: 'Lift to drag', body: <><Frac top={<i>L</i>} under={<i>D</i>} /> = <Frac top={CL} under={CD} /></> },
  { id: 'induced', tilt: 1, size: 1.04, fade: 0.95, label: 'Induced drag', body: <><i>C</i><sub>D,i</sub> = <Frac top={<>{CL}²</>} under={<>π<i>e AR</i></>} /></> },
  { id: 'mach', tilt: -2.5, size: 0.92, fade: 0.75, label: 'Mach number', body: <><i>M</i> = <Frac top={<i>v</i>} under={<i>a</i>} /></> },
]

/** Aerodynamics notes scribbled around the wing. Decorative only. */
export default function WingFormulas() {
  return (
    <div className="formulas" aria-hidden="true">
      {formulas.map(({ id, tilt, size, fade, label, body }, i) => (
        <motion.div
          key={id}
          className={`formula formula-${id}`}
          style={{ rotate: tilt, opacity: fade, '--scale': size }}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 8 + ((i * 3) % 5), repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="formula-label">{label}</span>
          <span className="formula-body">{body}</span>
        </motion.div>
      ))}
    </div>
  )
}
