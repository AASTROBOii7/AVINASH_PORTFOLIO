import { useEffect, useRef } from 'react'
import { HOME, REGIONS } from '../data/travel.js'
import { drawGlobe, RADIUS } from '../lib/globe.js'

// Every planet is drawn in a 300 x 300 box around 150, 150, lit from the upper left like Earth.
const RAD = Math.PI / 180
const polar = (r, deg) => [150 + r * Math.cos(deg * RAD), 150 + r * Math.sin(deg * RAD)]

function Earth() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = canvas.clientWidth
      canvas.width = canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawGlobe(ctx, { x: size / 2, y: size / 2, r: size * RADIUS, lat: HOME.lat, lon: HOME.lon, regions: REGIONS, names: 0, size })
    })
    sizes.observe(canvas)
    return () => sizes.disconnect()
  }, [])
  return <canvas ref={ref} />
}

/** Glow behind a round planet, and the shading that makes it a ball. */
const Glow = ({ id, color, r = 145 }) => (
  <>
    <radialGradient id={`${id}-glow`}>
      <stop offset="0.68" stopColor={color} stopOpacity="0.5" />
      <stop offset="0.8" stopColor={color} stopOpacity="0.16" />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
    <circle cx="150" cy="150" r={r} fill={`url(#${id}-glow)`} />
  </>
)
const Shade = ({ id, r }) => (
  <>
    <radialGradient id={`${id}-shade`} cx="0.32" cy="0.28" r="0.82">
      <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
      <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.6" stopColor="#05050f" stopOpacity="0.12" />
      <stop offset="1" stopColor="#05050f" stopOpacity="0.78" />
    </radialGradient>
    <circle cx="150" cy="150" r={r} fill={`url(#${id}-shade)`} />
  </>
)

const scribble = (y) => `M${Array.from({ length: 71 }, (_, i) => {
  const x = 46 + i * 3
  const bow = 14 * (1 - ((x - 150) / 104) ** 2)
  return `${x} ${(y - 6 + bow + (i % 2 ? -2.6 : 2.6) * (0.55 + 0.45 * Math.sin(i * 1.7 + y))).toFixed(1)}`
}).join('L')}`

/** A world of parchment, ringed by loose pages, with a quill planted on top. */
function Literature() {
  const pages = Array.from({ length: 9 }, (_, i) => {
    const a = i * 40 + 12
    return { a, x: 150 + 132 * Math.cos(a * RAD), y: 158 + 34 * Math.sin(a * RAD), size: 0.82 + 0.28 * Math.sin(a * RAD) }
  })
  const page = ({ a, x, y, size }) => (
    <g key={a} transform={`translate(${x} ${y}) rotate(${-14 + (a % 50) - 20}) scale(${size})`}>
      <path d="M-13 -17L9 -19L14 -13L13 17L-12 18Z" fill={Math.sin(a * RAD) > 0 ? '#fff4dc' : '#b79a78'} />
      <path d="M-8 -9H8M-8 -3H9M-8 3H6M-8 9H8" stroke="#6b4a35" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  )
  return (
    <svg viewBox="0 0 300 300">
      <Glow id="lit" color="#ffb765" r={138} />
      <g transform="rotate(-12 150 150)">{pages.filter((p) => Math.sin(p.a * RAD) <= 0).map(page)}</g>
      <clipPath id="lit-ball"><circle cx="150" cy="150" r="96" /></clipPath>
      <circle cx="150" cy="150" r="96" fill="#e8c48f" />
      <g clipPath="url(#lit-ball)" fill="none" stroke="#7a4f33" strokeOpacity="0.8" strokeWidth="2.4" strokeLinecap="round">
        {/* Lines of handwriting: a small wave, broken into words */}
        {[72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232].map((y, i) => (
          <path key={y} d={scribble(y)} strokeDasharray={['36 11 20 10 52 12', '16 10 46 12 28 11', '58 12 24 10 12 10'][i % 3]} strokeDashoffset={i * 23} />
        ))}
        <path d="M58 60Q86 150 58 240" stroke="#c0563f" strokeWidth="2.5" />
      </g>
      <Shade id="lit" r={96} />
      {/* Quill */}
      <path d="M150 62C158 40 176 14 212 2C214 30 198 56 164 68Z" fill="#fdf6ff" />
      <path d="M150 62C166 44 184 24 212 2C214 30 198 56 164 68Z" fill="#c9b8ec" />
      <path d="M212 2C186 22 160 48 142 84" fill="none" stroke="#5b3f7d" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(-12 150 150)">{pages.filter((p) => Math.sin(p.a * RAD) > 0).map(page)}</g>
    </svg>
  )
}

/** A humming world with a record for a ring. */
function Music() {
  const bars = [30, 54, 84, 60, 104, 74, 118, 66, 92, 48, 70, 36]
  const grooves = [142, 134, 126, 118]
  const half = (side) => (
    <g clipPath={`url(#mus-${side})`}>
      <ellipse cx="150" cy="150" rx="128" ry="33" fill="none" stroke="#15121f" strokeWidth="32" />
      <ellipse cx="150" cy="150" rx="145" ry="41" fill="none" stroke="#ff7ad1" strokeOpacity="0.75" strokeWidth="1.8" />
      {grooves.map((r) => <ellipse key={r} cx="150" cy="150" rx={r} ry={r * 0.27} fill="none" stroke="#8d7bb8" strokeOpacity="0.55" strokeWidth="1.2" />)}
      <path d="M20 132A128 33 0 0 1 60 121M240 179A128 33 0 0 0 278 163" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="14" />
    </g>
  )
  return (
    <svg viewBox="0 0 300 300">
      <defs>
        <linearGradient id="mus-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7ad1" /><stop offset="0.55" stopColor="#8b46e8" /><stop offset="1" stopColor="#3a1d8f" />
        </linearGradient>
        <clipPath id="mus-ball"><circle cx="150" cy="150" r="90" /></clipPath>
        <clipPath id="mus-back"><rect x="-20" y="60" width="340" height="90" /></clipPath>
        <clipPath id="mus-front"><rect x="-20" y="150" width="340" height="90" /></clipPath>
      </defs>
      <Glow id="mus" color="#d066ff" r={130} />
      <g transform="rotate(-18 150 150)">{half('back')}</g>
      <circle cx="150" cy="150" r="90" fill="url(#mus-fill)" />
      <g clipPath="url(#mus-ball)" fill="#ffd4f3" fillOpacity="0.5">
        {bars.map((b, i) => <rect key={i} x={66 + i * 14.4} y={150 - b / 2} width="8" height={b} rx="4" />)}
      </g>
      <Shade id="mus" r={90} />
      <g transform="rotate(-18 150 150)">{half('front')}</g>
      <g fill="#ffd9f4">
        <path d="M232 34V74A11 9 -20 1 1 226 66V26L262 18V60A11 9 -20 1 1 256 52V32Z" />
        <path d="M54 214V246A10 8 -20 1 1 49 239V204C56 212 68 212 68 226C64 220 58 218 54 218Z" />
      </g>
    </svg>
  )
}

/** A giant basketball, with a tennis ball for a moon. */
function Sport() {
  return (
    <svg viewBox="0 0 300 300">
      <defs>
        <clipPath id="spo-ball"><circle cx="150" cy="150" r="108" /></clipPath>
        <pattern id="spo-grip" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="1.2" fill="#7a2c08" fillOpacity="0.4" /></pattern>
      </defs>
      <Glow id="spo" color="#ff8a3d" />
      <circle cx="150" cy="150" r="108" fill="#ee7a2b" />
      <circle cx="150" cy="150" r="108" fill="url(#spo-grip)" />
      <g clipPath="url(#spo-ball)" transform="rotate(-20 150 150)" fill="none" stroke="#2a130c" strokeWidth="5.5">
        <path d="M150 36C172 100 172 200 150 264M36 150C100 172 200 172 264 150" />
        <path d="M66 56C124 104 124 196 66 244M234 56C186 104 186 196 234 244" />
      </g>
      <Shade id="spo" r={108} />
      <g className="planet-orbit">
        <circle cx="268" cy="72" r="19" fill="#d9ef4a" />
        <path d="M255 59Q270 72 257 87M281 58Q268 72 283 84" fill="none" stroke="#fbffe6" strokeWidth="3" />
        <circle cx="268" cy="72" r="19" fill="url(#spo-shade)" />
      </g>
    </svg>
  )
}

/** A cut-gem world of many facets, circled by a gear, a chip and a leaf. */
function Hobbies() {
  const outer = Array.from({ length: 10 }, (_, i) => polar([112, 106, 114, 104, 111, 107, 113, 105, 110, 108][i], i * 36 - 80))
  const inner = Array.from({ length: 5 }, (_, i) => polar(60, i * 72 - 62))
  const middle = [142, 140]
  const at = (list, i) => list[i % list.length]
  const facets = inner.flatMap((p, i) => [
    [at(outer, 2 * i), at(outer, 2 * i + 1), p],
    [at(outer, 2 * i + 1), at(outer, 2 * i + 2), p],
    [at(outer, 2 * i + 2), at(inner, i + 1), p],
    [p, at(inner, i + 1), middle],
  ])
  return (
    <svg viewBox="0 0 300 300">
      <Glow id="hob" color="#3be0a8" />
      {facets.map((points, i) => {
        const [x, y] = [0, 1].map((k) => (points[0][k] + points[1][k] + points[2][k]) / 3 - 150)
        const light = 46 - (x * 0.55 + y * 0.7) * 0.3 + (i % 3) * 3
        const color = `hsl(${158 + ((i * 47) % 50)} 62% ${Math.max(14, Math.min(76, light))}%)`
        return <path key={i} d={`M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`} fill={color} stroke={color} strokeWidth="1" strokeLinejoin="round" />
      })}
      <path d={`M${outer.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`} fill="none" stroke="#d6fff0" strokeOpacity="0.45" strokeWidth="1.5" strokeLinejoin="round" />
      <g className="planet-orbit">
        <circle cx="262" cy="70" r="13" fill="none" stroke="#ffd27a" strokeWidth="7" />
        <circle cx="262" cy="70" r="18.5" fill="none" stroke="#ffd27a" strokeWidth="6" strokeDasharray="7.3 7.23" />
        <g transform="translate(34 92) rotate(-15)">
          <path d="M-20 -7H20M-20 1H20M-20 9H20" stroke="#b9c6f2" strokeWidth="3" />
          <rect x="-14" y="-14" width="28" height="30" rx="4" fill="#4a55b8" stroke="#b9c6f2" strokeWidth="2" />
        </g>
        <g transform="translate(166 280) rotate(20)">
          <path d="M-22 6C-14 -14 10 -16 24 -8C16 12 -6 18 -22 6Z" fill="#8ee06a" />
          <path d="M-28 10C-12 4 4 0 18 -6" fill="none" stroke="#2f7a34" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

const LOOKS = { earth: Earth, literature: Literature, music: Music, sport: Sport, hobbies: Hobbies }

export default function Planet({ id }) {
  const Look = LOOKS[id]
  return <span className="planet" aria-hidden="true"><Look /></span>
}
