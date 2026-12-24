import { BONES, GEMS, GOLD, SURFACE } from '../data/underground.js'
import Reveal from './Reveal.jsx'

const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const range = (length, make) => Array.from({ length }, (_, i) => make(i))

/** The uneven line where one layer of earth meets the one above. */
const Seam = ({ seed }) => {
  const top = range(41, (i) => `${i * 40} ${(34 + 16 * Math.sin(i / 3.1 + seed) + 9 * Math.sin(i / 1.3 + seed * 2) + 6 * noise(i + seed * 50)).toFixed(1)}`)
  return <svg className="under-seam" viewBox="0 0 1600 80" preserveAspectRatio="none" aria-hidden="true"><path d={`M${top.join('L')}V80H0Z`} fill="currentColor" /></svg>
}

/** A lump with flat sides: a pebble, or a nugget. */
const lump = (x, y, r, seed) => `M${range(8, (i) => {
  const a = (i / 8) * Math.PI * 2 + noise(seed) * 3
  const reach = r * (0.75 + 0.35 * noise(seed + i * 7))
  return `${(x + Math.cos(a) * reach * 1.25).toFixed(1)} ${(y + Math.sin(a) * reach * 0.85).toFixed(1)}`
}).join('L')}Z`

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

/* Gems and gold ------------------------------------------------------------ */

// Each cut is its outline, then its facets: white where the light falls, black where it does not.
const CUTS = {
  brilliant: ['M28 20H72L94 42L50 92L6 42Z', [['M28 20L38 42H6Z', 0.35], ['M28 20H72L62 42H38Z', 0.6], ['M72 20L94 42H62Z', 0.2], ['M6 42H38L50 92Z', 0.12], ['M62 42H94L50 92Z', -0.32]]],
  emerald: ['M28 8H72L88 24V76L72 92H28L12 76V24Z', [['M28 8H72L64 24H36Z', 0.55], ['M12 24L28 8L36 24L26 34Z', 0.38], ['M12 24L26 34V66L12 76Z', 0.2], ['M36 24H64L74 34V66L64 76H36L26 66V34Z', 0.12], ['M36 24H56L26 58V34Z', 0.3], ['M88 24L74 34V66L88 76Z', -0.25], ['M28 92H72L64 76H36Z', -0.35], ['M88 76L72 92L64 76L74 66Z', -0.42]]],
  hexagon: ['M50 6L88 28V72L50 94L12 72V28Z', [['M50 6L68 38H32Z', 0.6], ['M50 6L88 28L68 38Z', 0.3], ['M50 6L12 28L32 38Z', 0.42], ['M12 28L32 38L12 72Z', 0.16], ['M88 28L68 38L88 72Z', -0.12], ['M32 38H68L50 70Z', 0.26], ['M88 72L68 38L50 70Z', -0.22], ['M88 72L50 70V94Z', -0.42], ['M12 72L50 70V94Z', -0.26]]],
  crystal: ['M50 4L70 26V80L54 94L34 86V26Z M74 48L86 36L94 50V84L78 92L70 84Z M30 56L18 44L8 58V84L22 92L34 86Z', [['M50 4L52 30L34 26Z', 0.6], ['M50 4L70 26L52 30Z', 0.25], ['M34 26L52 30L54 94L34 86Z', 0.3], ['M52 30L70 26V80L54 94Z', -0.22], ['M74 48L86 36L82 54L78 92L70 84Z', 0.32], ['M86 36L94 50V84L78 92L82 54Z', -0.25], ['M18 44L8 58V84L22 92L20 60Z', 0.35], ['M18 44L30 56L34 86L22 92L20 60Z', -0.15]]],
}
const Facets = ({ cut, color }) => (
  <>
    <path d={CUTS[cut][0]} fill={color} />
    {CUTS[cut][1].map(([d, light]) => <path key={d} d={d} fill={light > 0 ? '#fff' : '#000'} fillOpacity={Math.abs(light)} />)}
  </>
)

const Glint = ({ x, y, size, delay }) => (
  <path className="under-glint" style={{ animationDelay: `${-delay}s` }} d={`M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}Z`} fill="#fff" />
)

// Crystals growing out of both walls: x, y, size, turn, colour
const WALLS = [[-30, 560, 230, 62, '#8d6bf2'], [-40, 700, 280, 40, '#3fd0d4'], [70, 790, 170, 12, '#ef5b8c'], [1400, 520, 220, -58, '#19b98a'], [1370, 660, 290, -36, '#38a8f0'], [1290, 790, 170, -10, '#8d6bf2']]

// Veins of gold, each a cracked line with branches
const vein = (x, y, steps, dx, dy, seed) => `M${x} ${y}${range(steps, (i) => `L${(x + (i + 1) * dx + (noise(seed + i) - 0.5) * 46).toFixed(0)} ${(y + (i + 1) * dy + (noise(seed + i + 40) - 0.5) * 60).toFixed(0)}`).join('')}`
const VEINS = [[vein(-20, 130, 12, 46, 62, 3), 13], [vein(150, 330, 5, 52, -26, 9), 6], [vein(1620, 60, 13, -44, 64, 21), 14], [vein(1440, 330, 5, -46, -18, 33), 6], [vein(1330, 480, 4, 60, 34, 47), 7], [vein(260, 500, 4, -60, 40, 58), 7]]
// The heap at the bottom, back to front
const NUGGETS = range(150, (i) => {
  const x = noise(i + 300) * 1660 - 30
  const row = i / 150
  return { x, y: 800 + row * 100 - 46 * Math.abs(x / 800 - 1) ** 2 * (1 - row * 0.6), r: 20 + noise(i + 500) * 22, seed: i * 11 + 5, color: ['#f6c945', '#e0a42a', '#ffdf7e', '#c98a1e'][Math.floor(noise(i + 700) * 4)] }
})

const Words = ({ title, accent, text, as: Title = 'h3', children }) => (
  <Reveal className="under-words">
    <Title>{title}{accent && <> <span className="accent">{accent}</span></>}</Title>
    {[text].flat().map((line) => <p key={line}>{line}</p>)}
    {children}
  </Reveal>
)

/** Beneath the ground of Literature: bones, then gems, then gold. */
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
      <div className="under-layer under-gems">
        <Seam seed={2.4} />
        <Scene>
          <Pebbles seed={830} count={60} color="#7a62a8" />
          {WALLS.map(([x, y, size, turn, color]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2}) scale(${size / 100})`} opacity="0.55"><Facets cut="crystal" color={color} /></g>
          ))}
        </Scene>
        <div className="wrap">
          <Words {...GEMS} />
          <ul className="under-stones">
            {GEMS.stones.map(({ name, text, cut, color }, i) => (
              <li key={name}>
                <Reveal delay={(i % 4) * 0.08}>
                  <svg viewBox="0 0 100 100" aria-hidden="true" style={{ '--gem': color }}><Facets cut={cut} color={color} /><Glint x={34} y={24} size={13} delay={i * 1.3} /></svg>
                  <h4>{name}</h4>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="under-layer under-gold">
        <Seam seed={4.1} />
        <Scene>
          <defs><linearGradient id="und-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a3" /><stop offset="0.5" stopColor="#e2a72e" /><stop offset="1" stopColor="#a86c14" /></linearGradient></defs>
          <Pebbles seed={1240} count={60} color="#6a5a72" />
          <g fill="none" stroke="url(#und-gold)" strokeLinejoin="bevel">{VEINS.map(([d, w]) => <path key={d} d={d} strokeWidth={w} />)}</g>
          <path d="M0 775Q800 868 1600 775V900H0Z" fill="#8a5a14" />
          {NUGGETS.map(({ x, y, r, seed, color }) => (
            <g key={seed}>
              <path d={lump(x, y, r, seed)} fill={color} stroke="#7d4e0d" strokeOpacity="0.55" strokeWidth="2" />
              <path d={lump(x - r * 0.25, y - r * 0.25, r * 0.45, seed + 3)} fill="#fff" fillOpacity="0.3" />
            </g>
          ))}
          {[[210, 800, 20], [470, 836, 16], [700, 822, 24], [905, 850, 16], [1130, 822, 20], [1400, 796, 22], [120, 380, 14], [1480, 330, 16]].map(([x, y, size], i) => <Glint key={x} x={x} y={y} size={size} delay={i * 0.9} />)}
        </Scene>
        <div className="wrap">
          <Words {...GOLD}><a className="button button-primary" href="#contact">Say hello</a></Words>
        </div>
      </div>
    </section>
  )
}
