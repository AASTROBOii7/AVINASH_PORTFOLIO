import FallingBoy from './intro/FallingBoy.jsx'

export function ShipBack({ flameRef }) {
  return (
    <svg viewBox="0 0 480 260" className="boy" aria-hidden="true">
      <defs>
        <linearGradient id="ship-flame" x1="1" x2="0">
          <stop offset="0" stopColor="#f4fdff" />
          <stop offset="0.35" stopColor="#5be0f5" />
          <stop offset="1" stopColor="#7c83ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path ref={flameRef} d="M44 134C10 138 -30 146 -70 153C-30 160 10 168 44 172Z" fill="url(#ship-flame)" style={{ transformOrigin: '44px 153px' }} />
      <path d="M32 136L64 126V180L32 170Z" fill="#23253d" />
      <path d="M74 132L34 66C44 62 56 62 64 66L142 124Z" fill="#4a4e78" />
      {/* Seat back and the dark inside of the cockpit */}
      <path d="M160 128C150 108 150 90 160 84C168 80 176 84 178 92L190 130Z" fill="#343862" />
      <path d="M160 122C190 108 280 108 310 122V140H160Z" fill="#14151f" />
      <path d="M304 126L287 78M278 80L296 75" fill="none" stroke="#5d638f" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

export function ShipFront() {
  return (
    <svg viewBox="0 0 480 260" className="boy" aria-hidden="true">
      <defs>
        <linearGradient id="ship-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d638f" />
          <stop offset="0.5" stopColor="#a9b0d6" />
          <stop offset="1" stopColor="#f4f4f6" />
        </linearGradient>
        <linearGradient id="ship-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5be0f5" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c83ff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <path d="M306 122C314 104 312 86 304 70C336 78 358 98 368 126Z" fill="url(#ship-glass)" stroke="#bdf3fd" strokeOpacity="0.6" strokeWidth="1.5" />
      <path d="M58 130C96 114 132 116 160 122C200 134 268 134 308 122C372 120 432 134 464 160C430 194 340 214 232 212C152 212 92 198 56 178C48 162 48 144 58 130Z" fill="url(#ship-hull)" />
      <path d="M53 158C160 172 330 176 452 151C457 154 461 157 464 160C340 188 160 184 53 170Z" fill="#5be0f5" opacity="0.85" />
      <path d="M160 122C200 134 268 134 308 122" fill="none" stroke="#f4f4f6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="376" cy="148" r="13" fill="#14151f" stroke="#f4f4f6" strokeWidth="4" />
      <path d="M172 186L84 240C74 244 64 242 60 236L98 180Z" fill="#7c83c8" />
    </svg>
  )
}

/** The ship with the boy at the controls, as wide as its container. */
export default function Ship({ flameRef }) {
  return (
    <span className="ship">
      <ShipBack flameRef={flameRef} />
      <span className="ship-boy ride-boy"><FallingBoy /></span>
      <ShipFront />
    </span>
  )
}
