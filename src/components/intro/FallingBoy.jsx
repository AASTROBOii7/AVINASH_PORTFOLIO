// A tapered limb: a smooth curve through the joints, given a width at each one.
function limb(joints, widths) {
  const left = []
  const right = []
  const steps = 14
  const at = (i) => joints[clampIndex(i)]
  const clampIndex = (i) => Math.max(0, Math.min(joints.length - 1, i))
  for (let i = 0; i < joints.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let s = i ? 1 : 0; s <= steps; s++) {
      const t = s / steps
      const spline = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t
        + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)
      const slope = (k) => 0.5 * (p2[k] - p0[k]
        + 2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t
        + 3 * (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t)
      const [x, y, dx, dy] = [spline(0), spline(1), slope(0), slope(1)]
      const half = (widths[i] + (widths[i + 1] - widths[i]) * t) / 2
      const len = Math.hypot(dx, dy) || 1
      left.push([x - (dy / len) * half, y + (dx / len) * half])
      right.push([x + (dy / len) * half, y - (dx / len) * half])
    }
  }
  const text = (p) => p.map((n) => n.toFixed(1)).join(' ')
  const cap = (w) => `A${w / 2} ${w / 2} 0 0 0 `
  const last = right.at(-1)
  return `M${left.map(text).join('L')}${cap(widths.at(-1))}${text(last)}L${right.reverse().map(text).join('L')}${cap(widths[0])}${text(left[0])}Z`
}

// He falls on his back, seen from the side: head left, limbs trailing upward.
const farArm = limb([[158, 218], [190, 162], [186, 96]], [20, 15, 9])
const farLeg = limb([[238, 246], [296, 206], [352, 168]], [32, 23, 13])
const nearArm = limb([[142, 214], [128, 150], [152, 84]], [23, 17, 10])
const farShorts = limb([[236, 246], [266, 226], [294, 204]], [38, 38, 36])
const nearShorts = limb([[222, 250], [262, 252], [298, 238]], [42, 44, 42])
const nearSleeve = limb([[146, 218], [135, 192], [130, 170]], [32, 32, 30])
const nearLeg = limb([[232, 252], [306, 236], [326, 148]], [36, 26, 14])

export default function FallingBoy() {
  return (
    <svg viewBox="0 0 400 400" className="boy" aria-hidden="true">
      <defs>
        {/* Lit from below, by whatever he is falling toward. */}
        <linearGradient id="boy-near" gradientUnits="userSpaceOnUse" x1="200" y1="70" x2="180" y2="280">
          <stop offset="0" stopColor="#4a4e78" />
          <stop offset="0.55" stopColor="#a9b0d6" />
          <stop offset="1" stopColor="#f4f4f6" />
        </linearGradient>
        <linearGradient id="boy-shorts" gradientUnits="userSpaceOnUse" x1="260" y1="215" x2="256" y2="276">
          <stop offset="0" stopColor="#343862" />
          <stop offset="1" stopColor="#7c83c8" />
        </linearGradient>
        <linearGradient id="boy-far" gradientUnits="userSpaceOnUse" x1="200" y1="80" x2="200" y2="260">
          <stop offset="0" stopColor="#23253d" />
          <stop offset="1" stopColor="#5d638f" />
        </linearGradient>
      </defs>

      <g fill="url(#boy-far)">
        <path className="sway sway-a" style={{ transformOrigin: '158px 218px' }} d={farArm} />
        <g className="sway sway-b" style={{ transformOrigin: '238px 246px' }}>
          <path d={farLeg} />
          <path d={farShorts} fill="#2c2f4e" />
          <path d="M344 176C350 180 358 178 362 172L380 142C383 136 376 131 370 135L346 160C342 165 340 172 344 176Z" />
        </g>
      </g>

      <g fill="url(#boy-near)">
        <g className="sway sway-b" style={{ transformOrigin: '232px 252px' }}>
          <path d={nearLeg} />
          <path d={nearShorts} fill="url(#boy-shorts)" />
          <path d="M317 152C322 157 332 157 335 151L342 116C343 109 335 106 330 111L316 138C314 143 314 148 317 152Z" />
        </g>
        {/* Loose shirt, with the hem lifting at the waist */}
        <path d="M126 204C138 192 160 194 176 206C194 219 214 220 228 220C234 212 238 204 246 199C248 220 248 250 240 268C216 282 176 274 148 256C128 243 116 220 126 204Z" />
        <g className="sway sway-a" style={{ transformOrigin: '142px 214px' }}>
          <path d={nearArm} />
          <path d={nearSleeve} />
        </g>
        {/* Neck, head and wind-blown hair */}
        <path d="M118 196L142 212L132 236L104 218Z" />
        <path d="M76 184C80 168 98 160 114 168C119 171 119 175 123 178C126 181 122 184 123 188C126 206 112 222 95 221C79 219 71 202 76 184Z" />
        <path className="sway sway-hair" style={{ transformOrigin: '86px 200px' }} d="M106 170C98 162 100 150 106 142C94 146 88 154 87 162C82 154 82 144 86 134C74 142 70 154 72 166C64 162 60 154 60 146C52 160 54 176 62 186C56 186 51 183 47 179C50 198 66 220 92 222C84 206 88 184 106 170Z" />
      </g>
    </svg>
  )
}
