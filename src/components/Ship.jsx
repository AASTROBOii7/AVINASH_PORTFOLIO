// The ship is drawn in two halves on a 480 x 260 sheet, so that someone can drop in between them.
// Its canopy is dark glass: once it shuts, only the ship is to be seen.

export function ShipBack({ flameRef, canopyRef }) {
  return (
    <svg viewBox="0 0 480 260" className="boy" aria-hidden="true">
      <defs>
        <linearGradient id="ship-flame" x1="1" x2="0">
          <stop offset="0" stopColor="#f4fdff" />
          <stop offset="0.35" stopColor="#5be0f5" />
          <stop offset="1" stopColor="#7c83ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ship-canopy" x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#4a7fb5" />
          <stop offset="0.4" stopColor="#1f2f63" />
          <stop offset="1" stopColor="#0d1130" />
        </linearGradient>
      </defs>
      <path ref={flameRef} d="M44 134C10 138 -30 146 -70 153C-30 160 10 168 44 172Z" fill="url(#ship-flame)" style={{ transformOrigin: '44px 153px' }} />
      <path d="M32 136L64 126V180L32 170Z" fill="#23253d" />
      <path d="M38 134V172M48 131V175" stroke="#5d638f" strokeWidth="2.5" />
      <path d="M72 134L36 62C48 57 62 58 71 64L150 126Z" fill="#4a4e78" />
      <path d="M36 62C48 57 62 58 71 64L78 70L42 74Z" fill="#5be0f5" />
      <path d="M160 122C190 108 290 108 322 122V140H160Z" fill="#0b0c18" />
      {/* Hinged at the back */}
      <g ref={canopyRef} style={{ transformOrigin: '162px 124px' }}>
        <path d="M160 126C168 84 206 62 246 64C288 66 318 92 332 128Z" fill="url(#ship-canopy)" stroke="#c9d6ff" strokeWidth="3" strokeLinejoin="round" />
        <path d="M182 106C192 86 212 76 236 75" fill="none" stroke="#e8fbff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
        <path d="M262 65C274 82 280 104 281 127" fill="none" stroke="#c9d6ff" strokeOpacity="0.55" strokeWidth="2.5" />
      </g>
    </svg>
  )
}

export function ShipFront() {
  return (
    <svg viewBox="0 0 480 260" className="boy" aria-hidden="true">
      <defs>
        <linearGradient id="ship-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f77a8" />
          <stop offset="0.45" stopColor="#b9c0e2" />
          <stop offset="1" stopColor="#f7f7fb" />
        </linearGradient>
        <clipPath id="ship-body"><path d="M58 130C96 114 132 116 160 122C200 134 286 134 330 124C388 124 438 138 466 160C430 194 340 214 232 212C152 212 92 198 56 178C48 162 48 144 58 130Z" /></clipPath>
      </defs>
      <g clipPath="url(#ship-body)">
        <rect x="40" y="100" width="440" height="120" fill="url(#ship-hull)" />
        <path d="M404 100H480V220H392C410 190 414 150 404 100Z" fill="#4f5fc4" />
        <path d="M40 168C160 184 320 184 408 168V178C320 195 160 195 40 180Z" fill="#5be0f5" />
        <path d="M112 100C102 140 104 180 116 220" fill="none" stroke="#5d638f" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M40 200C180 222 340 218 440 186V230H40Z" fill="#6a72b0" fillOpacity="0.3" />
      </g>
      <path d="M160 122C200 134 286 134 330 124" fill="none" stroke="#f4f4f6" strokeWidth="4" strokeLinecap="round" />
      {[204, 246, 288].map((x) => (
        <g key={x}>
          <circle cx={x} cy="154" r="8" fill="#141a3c" stroke="#f7f7fb" strokeWidth="3" />
          <path d={`M${x - 4} 152a5 5 0 0 1 4 -3`} fill="none" stroke="#8cecfb" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <path d="M182 192L92 242C80 246 70 243 66 236L108 184Z" fill="#7c83c8" />
      <path d="M92 242C80 246 70 243 66 236L78 222L112 231Z" fill="#5be0f5" />
    </svg>
  )
}

/** The ship, shut and ready to fly, as wide as its container. */
export default function Ship({ flameRef }) {
  return (
    <span className="ship">
      <ShipBack flameRef={flameRef} />
      <ShipFront />
    </span>
  )
}
