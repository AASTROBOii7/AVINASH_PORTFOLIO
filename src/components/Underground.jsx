import { BONES, GOLD, SURFACE } from '../data/underground.js'
import { lump, noise, range } from '../lib/rock.js'
import Mine from './Mine.jsx'
import Reveal from './Reveal.jsx'

/** The uneven line where one layer of earth meets the one above. */
const Seam = ({ seed }) => {
  const top = range(41, (i) => `${i * 40} ${(34 + 16 * Math.sin(i / 3.1 + seed) + 9 * Math.sin(i / 1.3 + seed * 2) + 6 * noise(i + seed * 50)).toFixed(1)}`)
  return <svg className="under-seam" viewBox="0 0 1600 80" preserveAspectRatio="none" aria-hidden="true"><path d={`M${top.join('L')}V80H0Z`} fill="currentColor" /></svg>
}

/** What lies about in a layer, drawn 1600 x 900 and cropped to fit it. */
const Scene = ({ children }) => <svg className="under-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{children}</svg>

/** Only grit in the middle, where the words are. */
const Pebbles = ({ seed, count, color }) => range(count, (i) => {
  const n = seed + i * 3
  const x = noise(n) * 1600
  return <path key={i} d={lump(x, 60 + noise(n + 1) * 830, 3 + noise(n + 2) ** 3 * (Math.abs(x - 800) < 430 ? 4 : 27), n)} fill={i % 3 ? color : '#000'} fillOpacity={i % 3 ? 0.35 : 0.16} />
})

/* The dinosaur ------------------------------------------------------------- */

const BONE = '#ecdcc0'
const FAR = '#a98d74'

/** One long bone, knobbed at both ends. */
const Long = ({ from: [x, y], to: [u, v], w, color = BONE }) => {
  const l = Math.hypot(u - x, v - y)
  const [nx, ny] = [(-(v - y) / l) * w * 0.55, ((u - x) / l) * w * 0.55]
  return (
    <g fill={color}>
      <path d={`M${x} ${y}L${u} ${v}`} stroke={color} strokeWidth={w} />
      {[[x, y], [u, v]].map(([cx, cy]) => [1, -1].map((s) => <circle key={`${cx} ${s}`} cx={cx + nx * s} cy={cy + ny * s} r={w * 0.72} />))}
    </g>
  )
}

const SPINE = [[262, 138], [318, 178], [372, 186], [450, 166], [560, 160], [680, 178], [800, 196], [930, 204], [1060, 182], [1180, 128]]
/** A point along the spine, k from 0 (neck) to 1 (tail), as a smooth curve through the points above. */
const spine = (k) => {
  const at = Math.min(k * (SPINE.length - 1), SPINE.length - 1.0001)
  const i = Math.floor(at)
  const f = at - i
  const p = (j) => SPINE[Math.min(Math.max(j, 0), SPINE.length - 1)]
  return [0, 1].map((a) => {
    const [p0, p1, p2, p3] = [p(i - 1)[a], p(i)[a], p(i + 1)[a], p(i + 2)[a]]
    return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
  })
}
const VERTEBRAE = range(50, (i) => {
  const [x, y] = spine(i / 49)
  const [u, v] = spine(i / 49 + 0.004)
  return { x, y, turn: (Math.atan2(v - y, u - x) * 180) / Math.PI, size: 1 - Math.max(0, i - 24) / 31 }
})
const RIBS = range(11, (i) => {
  const [x, y] = spine(0.27 + i * 0.024)
  return { x, y, long: 74 + 74 * Math.sin(((i + 1.5) / 12) * Math.PI) }
})

const Leg = ({ joints: [hip, knee, ankle, foot], color }) => (
  <>
    <Long from={hip} to={knee} w={21} color={color} />
    <Long from={knee} to={ankle} w={15} color={color} />
    <Long from={ankle} to={foot} w={12} color={color} />
    {[[-62, 14], [-50, 24], [-26, 28], [22, 20]].map(([dx, dy]) => (
      <path key={dx} d={`M${foot[0]} ${foot[1] - 6}Q${foot[0] + dx * 0.6} ${foot[1] - 4} ${foot[0] + dx} ${foot[1] + dy}Q${foot[0] + dx * 0.45} ${foot[1] + dy * 0.7} ${foot[0]} ${foot[1] + 7}Z`} fill={color} />
    ))}
  </>
)

const teeth = (from, to, count, y, tall) => range(count, (i) => {
  const w = (to - from) / count
  const x = from + i * w
  return `M${x} ${y(x)}h${w * 0.86}L${x + w * 0.5} ${y(x) + tall * (0.7 + 0.5 * noise(i + from))}Z`
}).join('')

const Dinosaur = () => (
  <svg className="under-dino" viewBox="30 60 1170 470" role="img" aria-label="The skeleton of a dinosaur, lying in the rock">
    <Leg joints={[[704, 204], [746, 318], [806, 408], [780, 484]]} color={FAR} />
    <Long from={[384, 262]} to={[418, 296]} w={8} color={FAR} />
    <Long from={[418, 296]} to={[392, 326]} w={6} color={FAR} />
    <g fill="none" stroke={BONE} strokeWidth="8" strokeLinecap="round">
      {RIBS.map(({ x, y, long }) => <path key={x} d={`M${x} ${y}C${x + 34} ${y + long * 0.3} ${x + 30} ${y + long * 0.8} ${x - 8} ${y + long}`} />)}
    </g>
    {VERTEBRAE.map(({ x, y, turn, size }, i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill={BONE}>
        <rect x="-8" y="-10" width="16" height="20" rx="5" />
        <path d="M-5 -8L1 -31Q6 -34 9 -29L6 -8Z" />
        {i > 28 && <path d="M-3 8L4 27Q8 29 9 25L5 8Z" />}
      </g>
    ))}
    {/* Hips, shoulder and the famously small arm */}
    <path d="M628 172C650 142 736 146 764 178C750 208 724 214 708 208C690 226 666 212 654 202C640 200 628 190 628 172Z" fill={BONE} />
    <Long from={[676, 206]} to={[634, 304]} w={12} />
    <Long from={[716, 206]} to={[768, 284]} w={10} />
    <Leg joints={[[692, 200], [622, 312], [694, 410], [660, 486]]} color={BONE} />
    <path d="M438 164C420 190 392 236 372 262C362 270 352 258 358 248C376 220 404 178 424 158Z" fill={BONE} />
    <Long from={[366, 260]} to={[396, 306]} w={9} />
    <Long from={[396, 306]} to={[360, 330]} w={7} />
    <path d="M362 326L334 332L346 340L332 350L366 338Z" fill={BONE} />
    {/* The skull, with the rock showing through it */}
    <path
      fill={BONE} fillRule="evenodd"
      d="M290 122C268 92 218 84 184 98C144 104 92 114 66 142C52 158 54 180 66 190L232 198C258 206 290 184 294 152ZM204 112C224 104 238 118 232 134C228 148 212 150 206 138C200 130 196 118 204 112ZM182 128C190 146 190 164 178 172L130 170C128 152 152 130 182 128ZM82 150C92 140 108 140 112 148C108 160 92 164 84 160ZM250 130C264 126 276 136 274 152C268 170 250 176 244 166C240 152 242 136 250 130Z"
    />
    <path d={teeth(68, 222, 13, (x) => 187 + (x - 68) * 0.05, 21)} fill="#fff6e2" />
    <path d="M262 192L284 206C276 246 236 268 196 266C156 270 122 280 92 274C78 270 76 256 88 250C130 246 200 244 236 226Z" fill={BONE} />
    <path d={teeth(92, 206, 10, (x) => 254 - (x - 92) * 0.07, -17)} fill="#fff6e2" />
  </svg>
)

const Words = ({ title, accent, text, as: Title = 'h3', children }) => (
  <Reveal className="under-words">
    <Title>{title}{accent && <> <span className="accent">{accent}</span></>}</Title>
    {[text].flat().map((line) => <p key={line}>{line}</p>)}
    {children}
  </Reveal>
)

/** Beneath the ground of Literature: bones, then a gold mine to dig the gems out of. */
export default function Underground() {
  return (
    <section id="underground" className="under" aria-label="Underground">
      <div className="under-layer under-soil">
        <Scene>
          <Pebbles seed={11} count={90} color="#e2b27c" />
          {/* Roots reaching down from the surface */}
          <g fill="none" stroke="#3d2116" strokeOpacity="0.6" strokeLinecap="round">
            <path d="M190 0C200 120 130 190 170 300C196 380 150 440 176 520M172 210C230 260 250 300 244 380M160 300C110 340 100 380 108 440" strokeWidth="9" />
            <path d="M1390 0C1370 110 1450 180 1414 290C1390 370 1440 430 1420 500M1424 200C1360 250 1340 300 1350 370M1416 300C1470 330 1490 370 1484 430" strokeWidth="9" />
          </g>
        </Scene>
        <div className="wrap"><Words as="h2" {...SURFACE} /></div>
      </div>
      <div className="under-layer under-bones">
        <Seam seed={1} />
        <Scene><Pebbles seed={420} count={80} color="#b98a68" /></Scene>
        <div className="wrap">
          <Words {...BONES} />
          <Dinosaur />
        </div>
      </div>
      {/* The bottom of the dig is the portfolio's own paper */}
      <div className="under-layer under-gold">
        <Seam seed={2.4} />
        <div className="wrap">
          <Reveal className="mine-head">
            <p className="eyebrow">Fig. 02 — The mine</p>
            <h3>{GOLD.title} <span className="accent">{GOLD.accent}</span></h3>
            <div>
              {GOLD.text.map((line) => <p key={line}>{line}</p>)}
              <a className="button button-primary" href="#contact">Say hello</a>
            </div>
          </Reveal>
          <Mine />
        </div>
      </div>
    </section>
  )
}
