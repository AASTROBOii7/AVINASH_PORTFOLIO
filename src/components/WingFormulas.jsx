import { motion } from 'framer-motion'

const Frac = ({ top, under }) => <span className="frac"><span>{top}</span><span>{under}</span></span>
const HALF = <Frac top="1" under="2" />
const CL = <><i>C</i><sub>L</sub></>
const CD = <><i>C</i><sub>D</sub></>

// Placed one by one in index.css.
const above = [
  { id: 'lift', label: 'Lift', body: <><i>L</i> = {HALF} <i>ρv</i>²<i>S</i> {CL}</> },
  { id: 'bernoulli', label: 'Bernoulli', body: <><i>P</i> + {HALF} <i>ρv</i>² + <i>ρgh</i> = const</> },
  { id: 'reynolds', label: 'Reynolds number', body: <><i>Re</i> = <Frac top={<i>ρvL</i>} under={<i>μ</i>} /></> },
  { id: 'airfoil', label: 'Thin airfoil', body: <>{CL} = 2π<i>α</i></> },
]

// Laid out as a grid under the wing.
const below = [
  { id: 'drag', label: 'Drag', body: <><i>D</i> = {HALF} <i>ρv</i>²<i>S</i> {CD}</> },
  { id: 'ratio', label: 'Lift to drag', body: <><Frac top={<i>L</i>} under={<i>D</i>} /> = <Frac top={CL} under={CD} /></> },
  { id: 'aspect', label: 'Aspect ratio', body: <><i>AR</i> = <Frac top={<><i>b</i>²</>} under={<i>S</i>} /></> },
  { id: 'induced', label: 'Induced drag', body: <><i>C</i><sub>D,i</sub> = <Frac top={<>{CL}²</>} under={<>π<i>e AR</i></>} /></> },
  { id: 'circulation', label: 'Kutta-Joukowski', body: <><i>L</i>′ = <i>ρv</i>Γ</> },
  { id: 'mach', label: 'Mach number', body: <><i>M</i> = <Frac top={<i>v</i>} under={<i>a</i>} /></> },
]

const Formula = ({ id, label, body, i }) => (
  <motion.div
    className={`formula formula-${id}`}
    animate={{ y: [-3, 3, -3] }}
    transition={{ duration: 8 + (i % 5), repeat: Infinity, ease: 'easeInOut' }}
  >
    <span className="formula-label">{label}</span>
    <span className="formula-body">{body}</span>
  </motion.div>
)

/** Aerodynamics notes framing the wing, like callouts on a drawing. Decorative only. */
export default function WingFormulas() {
  return (
    <div className="formulas" aria-hidden="true">
      {above.map((f, i) => <Formula key={f.id} {...f} i={i} />)}
      <div className="formulas-below">
        {/* One pace for the whole grid, so its rows stay level. */}
        {below.map((f) => <Formula key={f.id} {...f} i={2} />)}
      </div>
    </div>
  )
}
