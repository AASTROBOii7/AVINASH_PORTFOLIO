import { motion } from 'framer-motion'

const Frac = ({ top, under }) => <span className="frac"><span>{top}</span><span>{under}</span></span>
const HALF = <Frac top="1" under="2" />
const CL = <><i>C</i><sub>L</sub></>
const CD = <><i>C</i><sub>D</sub></>

// Each id has its own spot around the wing in index.css.
const formulas = [
  { id: 'lift', label: 'Lift', body: <><i>L</i> = {HALF} <i>ρv</i>²<i>S</i> {CL}</> },
  { id: 'bernoulli', label: 'Bernoulli', body: <><i>P</i> + {HALF} <i>ρv</i>² + <i>ρgh</i> = const</> },
  { id: 'reynolds', label: 'Reynolds number', body: <><i>Re</i> = <Frac top={<i>ρvL</i>} under={<i>μ</i>} /></> },
  { id: 'circulation', label: 'Kutta-Joukowski', body: <><i>L</i>′ = <i>ρv</i>Γ</> },
  { id: 'mach', label: 'Mach number', body: <><i>M</i> = <Frac top={<i>v</i>} under={<i>a</i>} /></> },
  { id: 'airfoil', label: 'Thin airfoil', body: <>{CL} = 2π<i>α</i></> },
  { id: 'drag', label: 'Drag', body: <><i>D</i> = {HALF} <i>ρv</i>²<i>S</i> {CD}</> },
  { id: 'aspect', label: 'Aspect ratio', body: <><i>AR</i> = <Frac top={<><i>b</i>²</>} under={<i>S</i>} /></> },
  { id: 'ratio', label: 'Lift to drag', body: <><Frac top={<i>L</i>} under={<i>D</i>} /> = <Frac top={CL} under={CD} /></> },
  { id: 'induced', label: 'Induced drag', body: <><i>C</i><sub>D,i</sub> = <Frac top={<>{CL}²</>} under={<>π<i>e AR</i></>} /></> },
]

/** Aerodynamics notes framing the wing, like callouts on a drawing. Decorative only. */
export default function WingFormulas() {
  return (
    <div className="formulas" aria-hidden="true">
      {formulas.map(({ id, label, body }, i) => (
        <motion.div
          key={id}
          className={`formula formula-${id}`}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 8 + (i % 5), repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="formula-label">{label}</span>
          <span className="formula-body">{body}</span>
        </motion.div>
      ))}
    </div>
  )
}
