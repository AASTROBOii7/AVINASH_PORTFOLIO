import { motion } from 'framer-motion'
import { useState } from 'react'

const draw = {
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: 1, ease: [0.16, 1, 0.3, 1] },
}
const Line = (props) => <motion.path {...draw} {...props} />

// Half a plan view, mirrored about the centreline.
const Mirrored = ({ d }) => (
  <>
    <Line d={d} />
    <g transform="scale(-1 1)"><Line d={d} /></g>
  </>
)

const Rotor = ({ x = 0, y = 0, r, blades }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} className="rotor-disc" />
    <g className="rotor">
      {/* Keeps the spin centred on the hub whatever the blade count */}
      <circle r={r} fill="none" stroke="none" />
      {Array.from({ length: blades }, (_, i) => (
        <path key={i} d={`M0 0L${r - 2} 0`} transform={`rotate(${(360 / blades) * i})`} />
      ))}
    </g>
    <circle r="3" className="hub" />
  </g>
)

const frames = {
  Aircraft: (
    <>
      <Mirrored d="M0 -90C6 -82 9 -68 9 -50L9 -26L104 18L104 30L9 16L6 60L36 78L36 86L0 78" />
      <Mirrored d="M34 -14L34 -26Q38 -34 42 -26L42 -10" />
      <Line d="M0 48L0 88" />
      <Line d="M-5 -66Q0 -74 5 -66" />
    </>
  ),
  Drone: (
    <>
      <Mirrored d="M0 -24L10 -24Q18 -22 20 -14L62 -50M66 -44L22 -4L22 6L66 46M62 52L18 16Q14 26 0 28" />
      <Line d="M-7 -14L7 -14L7 -4L-7 -4Z" />
      {[[-66, -48], [66, -48], [-66, 50], [66, 50]].map(([x, y]) => <Rotor key={`${x}${y}`} x={x} y={y} r={35} blades={2} />)}
    </>
  ),
  Helicopter: (
    <>
      <Mirrored d="M0 -72C14 -68 19 -46 18 -24C17 -4 8 8 4 18L3 74L18 76L18 82L3 82L0 90" />
      <Line d="M-13 -46Q0 -56 13 -46" />
      <Mirrored d="M18 -30L27 -30M18 -8L27 -8M27 -44L27 4" />
      <Line d="M7 70L7 96" />
      <Rotor y={-20} r={74} blades={4} />
    </>
  ),
}

export default function AirframeDemo() {
  const [shown, setShown] = useState('Aircraft')
  return (
    <div className="demo airframe">
      <svg viewBox="-120 -100 240 200" role="img" aria-label={`${shown}, seen from above`}>
        <g key={shown}>{frames[shown]}</g>
      </svg>
      <div className="airframe-picker" role="group" aria-label="Choose a flying machine">
        {Object.keys(frames).map((frame) => (
          <button key={frame} type="button" className="demo-button" aria-pressed={frame === shown} onClick={() => setShown(frame)}>
            {frame}
          </button>
        ))}
      </div>
    </div>
  )
}
