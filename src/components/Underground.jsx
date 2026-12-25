import { BONES, GOLD, SURFACE } from '../data/underground.js'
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

// Each cut is its outline, then its facets: white where the light falls, black where it does not, or a colour of their own.
const CUTS = {
  brilliant: ['M28 20H72L94 42L50 92L6 42Z', [['M28 20L38 42H6Z', 0.35], ['M28 20H72L62 42H38Z', 0.6], ['M72 20L94 42H62Z', 0.2], ['M6 42H38L50 92Z', 0.12], ['M62 42H94L50 92Z', -0.32]]],
  emerald: ['M28 8H72L88 24V76L72 92H28L12 76V24Z', [['M28 8H72L64 24H36Z', 0.55], ['M12 24L28 8L36 24L26 34Z', 0.38], ['M12 24L26 34V66L12 76Z', 0.2], ['M36 24H64L74 34V66L64 76H36L26 66V34Z', 0.12], ['M36 24H56L26 58V34Z', 0.3], ['M88 24L74 34V66L88 76Z', -0.25], ['M28 92H72L64 76H36Z', -0.35], ['M88 76L72 92L64 76L74 66Z', -0.42]]],
  crystal: ['M50 4L70 26V80L54 94L34 86V26Z M74 48L86 36L94 50V84L78 92L70 84Z M30 56L18 44L8 58V84L22 92L34 86Z', [['M50 4L52 30L34 26Z', 0.6], ['M50 4L70 26L52 30Z', 0.25], ['M34 26L52 30L54 94L34 86Z', 0.3], ['M52 30L70 26V80L54 94Z', -0.22], ['M74 48L86 36L82 54L78 92L70 84Z', 0.32], ['M86 36L94 50V84L78 92L82 54Z', -0.25], ['M18 44L8 58V84L22 92L20 60Z', 0.35], ['M18 44L30 56L34 86L22 92L20 60Z', -0.15]]],
  cabochon: ['M50 12C76 12 92 30 92 52C92 76 74 90 50 90C26 90 8 76 8 52C8 30 24 12 50 12Z', [['M92 52C92 76 74 90 50 90C26 90 8 76 8 52C16 70 32 78 52 78C72 78 86 68 92 52Z', -0.28], ['M24 40C28 26 42 20 56 21C44 26 34 33 30 45C28 50 22 47 24 40Z', 0.6]]],
  pebble: ['M36 14C58 6 86 18 92 42C98 66 78 90 50 90C24 92 6 72 10 48C12 32 20 20 36 14Z', [['M92 42C98 66 78 90 50 90C24 92 6 72 10 48C18 70 34 78 54 77C74 76 88 64 92 42Z', -0.26], ['M30 15L37 32L31 48L44 62L41 90L46 90L48 61L36 47L41 32L34 14Z', 0.6, '#5b3a22'], ['M46 61L64 54L76 62L95 56L95 59L76 66L64 58L47 65Z', 0.6, '#5b3a22'], ['M39 32L56 28L66 12L69 13L58 31L40 35Z', 0.45, '#5b3a22'], ['M18 42C20 32 25 26 30 25C29 32 25 40 21 46Z', 0.5]]],
  opal: ['M50 12C76 12 92 30 92 52C92 76 74 90 50 90C26 90 8 76 8 52C8 30 24 12 50 12Z', [['M12 50C16 34 30 34 36 44C40 54 26 62 18 62Z', 0.7, '#3fc8d8'], ['M36 40C40 24 58 20 62 32C60 44 46 50 36 40Z', 0.65, '#ff8a5c'], ['M64 26C78 26 88 38 86 50C74 52 62 42 64 26Z', 0.65, '#6fd67c'], ['M40 54C48 44 62 46 64 58C60 70 44 68 40 54Z', 0.65, '#a85cf0'], ['M68 56C78 52 88 56 86 64C80 76 68 72 68 56Z', 0.65, '#ff5fa0'], ['M22 68C32 62 42 68 46 78C40 86 26 82 22 68Z', 0.7, '#f7cf4a'], ['M52 74C60 70 68 74 70 80C62 88 52 86 52 74Z', 0.6, '#4a9cf5'], ['M92 52C92 76 74 90 50 90C26 90 8 76 8 52C16 70 32 80 52 80C72 80 86 68 92 52Z', -0.18], ['M24 38C28 25 42 19 56 20C44 25 34 30 29 41C27 45 22 43 24 38Z', 0.85]]],
  rough: ['M46 8L74 16L92 44L82 76L54 92L22 82L8 50L20 22Z', [['M46 8L42 38L20 22Z', 0.6], ['M46 8L74 16L64 40L42 38Z', 0.35], ['M74 16L92 44L64 40Z', 0.1], ['M20 22L42 38L30 60L8 50Z', 0.22], ['M42 38L64 40L58 66L30 60Z', 0.5], ['M64 40L92 44L82 76L58 66Z', -0.2], ['M8 50L30 60L22 82Z', -0.12], ['M30 60L58 66L54 92L22 82Z', -0.26], ['M58 66L82 76L54 92Z', -0.42]]],
}
const Facets = ({ cut, color }) => (
  <>
    <path d={CUTS[cut][0]} fill={color} />
    {CUTS[cut][1].map(([d, light, fill = light > 0 ? '#fff' : '#000']) => <path key={d} d={d} fill={fill} fillOpacity={Math.abs(light)} />)}
  </>
)

const Glint = ({ x, y, size, delay }) => (
  <path className="under-glint" style={{ animationDelay: `${-delay}s` }} d={`M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}Z`} fill="#fff" />
)

const STONES = [['pebble', '#2fb9b3'], ['crystal', '#9a63ee'], ['brilliant', '#e5304f'], ['cabochon', '#2fa866'], ['opal', '#e6e4f2'], ['emerald', '#58c4ee'], ['rough', '#bfd0da'], ['emerald', '#19b98a'], ['brilliant', '#4a7df0']]

/* The mine: looking down the tunnel, drawn 1600 x 900. Phones see the middle half. */
const ROCKS = range(273, (i) => {
  const [col, row] = [i % 21, Math.floor(i / 21)]
  const [x, y] = [col * 82 - 20 + noise(i + 60) * 50, 110 + row * 52 + noise(i + 90) * 40]
  const rich = noise(i + 7)
  return { d: lump(x, y, 40 + noise(i + 30) * 26, i * 3 + 2), shine: lump(x - 12, y - 12, 17, i * 3 + 5), rich: rich > 0.62, color: rich > 0.84 ? '#ffdf7e' : rich > 0.62 ? '#f0bb3c' : rich > 0.3 ? '#b47a22' : '#8a5a1c' }
})
// Gems in the walls: middle x and y, size, turn, and which stone
const IN_WALL = [
  [70, 230, 96, -14, 2], [215, 360, 84, 18, 5], [85, 480, 104, 10, 1], [250, 585, 80, -20, 3], [80, 690, 92, 16, 4], [330, 200, 78, 12, 0], [365, 455, 70, -8, 8], [215, 745, 70, 24, 6],
  [505, 215, 66, -16, 1], [525, 375, 62, 14, 2], [500, 520, 66, 8, 7], [555, 625, 50, -12, 4], [650, 165, 58, 20, 3], [800, 145, 70, -6, 4], [950, 170, 60, -18, 5],
  [1080, 235, 68, 14, 2], [1075, 395, 62, -10, 0], [1110, 530, 66, 16, 1], [1260, 205, 80, -12, 7], [1240, 440, 74, 10, 4], [1370, 330, 88, 20, 8], [1520, 220, 94, -16, 3], [1500, 460, 104, 8, 2], [1350, 590, 82, -14, 5], [1530, 670, 92, 12, 0], [1380, 750, 68, -24, 1],
]
const IN_CART = [[728, 640, 60, -16, 5], [872, 640, 60, 18, 1], [770, 612, 62, 10, 4], [832, 610, 64, -12, 3], [800, 634, 72, 4, 2], [745, 664, 48, 20, 7], [856, 664, 48, -14, 8]]
const Gems = ({ at, socket }) => at.map(([x, y, size, turn, i]) => {
  const [cut, color] = STONES[i]
  return (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 100}) translate(-50 -50)`}>
      {socket && <path d={CUTS[cut][0]} fill="#3d2308" stroke="#3d2308" strokeWidth="16" strokeLinejoin="round" />}
      <Facets cut={cut} color={color} />
    </g>
  )
})

const Lantern = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cy="46" r="150" fill="url(#mine-glow)" />
    <path d="M0 0V22M-13 34Q0 8 13 34" fill="none" stroke="#2a1a10" strokeWidth="4" />
    <path d="M-13 34H13L17 66H-17Z" fill="#ffe9a3" /><path d="M0 40Q9 52 0 62Q-9 52 0 40Z" fill="#ff9d3c" />
    <path d="M-17 30H17V37H-17ZM-20 64H20V73H-20Z" fill="#2a1a10" />
  </g>
)

const Mine = () => (
  <svg className="under-mine" viewBox="0 0 1600 900" role="img" aria-label="A gold mine with gems of every colour in its walls, and a cart full of the ones already collected">
    <defs>
      <radialGradient id="mine-glow"><stop stopColor="#ffd98a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffb648" stopOpacity="0" /></radialGradient>
      <radialGradient id="mine-shade" gradientUnits="userSpaceOnUse" cx="800" cy="480" r="900" gradientTransform="translate(0 144) scale(1 0.7)"><stop offset="0.35" stopColor="#0f0c16" stopOpacity="0" /><stop offset="1" stopColor="#0f0c16" stopOpacity="0.72" /></radialGradient>
      <linearGradient id="mine-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3a2112" /><stop offset="1" stopColor="#6b431c" /></linearGradient>
    </defs>
    <path d="M0 110H1600V900H0Z" fill="#5a3712" />
    {ROCKS.map(({ d, shine, rich, color }) => <g key={d}><path d={d} fill={color} stroke="#4a2b0c" strokeWidth="3" />{rich && <path d={shine} fill="#fff" fillOpacity="0.28" />}</g>)}
    <path d="M0 60H1600V900H0Z" fill="url(#mine-shade)" style={{ mixBlendMode: 'multiply' }} />
    <Gems at={IN_WALL} socket />
    {/* The tunnel, going on into the dark, and the floor */}
    <path d="M622 712L630 420L668 330L745 292H855L932 330L970 420L978 712Z" fill="#2b170d" />
    <path d="M690 690L696 470L728 408L800 388L872 408L904 470L910 690Z" fill="#0d0708" />
    <path d="M690 690H910L978 712L1190 760L1600 830V900H0V830L410 760L622 712Z" fill="url(#mine-floor)" />
    {range(7, (i) => { const k = (i / 6) ** 1.6; const y = 700 + k * 185; const w = 62 + k * 190; return <path key={i} d={`M${800 - w} ${y}H${800 + w}L${800 + w * 1.04} ${y + 6 + k * 15}H${800 - w * 1.04}Z`} fill="#2f1a0e" /> })}
    <path d="M764 690H770L668 900H646ZM830 690H836L954 900H932Z" fill="#a9a3a8" />
    {/* Timber */}
    <g fill="#7a4a24" stroke="#2f1a0e" strokeWidth="5" strokeLinejoin="round">
      <path d="M606 728L614 330H654L650 728ZM950 728L946 330H986L994 728Z" />
      <path d="M572 290L1028 284L1032 336L570 342Z" />
      <path d="M652 420L720 340H752L652 460ZM948 420L880 340H848L948 460Z" />
    </g>
    <path d="M590 308L1010 302M600 326L880 321M628 360L624 700M966 360L974 700" fill="none" stroke="#a87443" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
    <Lantern x={690} y={340} /><Lantern x={910} y={340} />
    {/* The cart, with what has been collected so far */}
    <Gems at={IN_CART} />
    <path d="M686 662H914L888 790H712Z" fill="#5c6270" stroke="#23252e" strokeWidth="6" strokeLinejoin="round" />
    <path d="M676 652H924V676H676Z" fill="#838a99" stroke="#23252e" strokeWidth="5" strokeLinejoin="round" />
    <path d="M756 680L764 786M844 680L836 786" stroke="#3c404c" strokeWidth="9" />
    {[704, 730, 800, 870, 896].map((x) => <circle key={x} cx={x} cy="664" r="4" fill="#23252e" />)}
    {[734, 866].map((x) => <g key={x}><circle cx={x} cy="800" r="27" fill="#3c404c" stroke="#23252e" strokeWidth="6" /><circle cx={x} cy="800" r="9" fill="#a9a3a8" /></g>)}
    {/* The pickaxe, left ready against the timber */}
    <g transform="translate(1062 800) rotate(-14)">
      <path d="M-7 0L-5 -205H7L9 0Z" fill="#a87443" stroke="#2f1a0e" strokeWidth="4" />
      <path d="M-88 -158Q-50 -212 0 -214Q50 -212 88 -158Q46 -184 0 -184Q-46 -184 -88 -158Z" fill="#b9bfcb" stroke="#23252e" strokeWidth="5" strokeLinejoin="round" />
    </g>
    {[[62, 212, 20], [502, 200, 15], [1500, 440, 20], [1085, 222, 15], [808, 130, 15], [352, 445, 14], [806, 622, 15], [1262, 190, 16]].map(([x, y, size], i) => <Glint key={x} x={x} y={y} size={size} delay={i * 0.9} />)}
  </svg>
)

const Words = ({ title, accent, text, as: Title = 'h3', children }) => (
  <Reveal className="under-words">
    <Title>{title}{accent && <> <span className="accent">{accent}</span></>}</Title>
    {[text].flat().map((line) => <p key={line}>{line}</p>)}
    {children}
  </Reveal>
)

/** Beneath the ground of Literature: bones, then a gold mine with gems in its walls. */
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
      <div className="under-layer under-gold">
        <Seam seed={2.4} />
        <Scene><Pebbles seed={1240} count={60} color="#6a5a72" /></Scene>
        <div className="wrap">
          <Words {...GOLD}><a className="button button-primary" href="#contact">Say hello</a></Words>
        </div>
        <Mine />
      </div>
    </section>
  )
}
