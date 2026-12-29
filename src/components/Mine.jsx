import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { GEMS } from '../data/underground.js'
import { lump, noise, range } from '../lib/rock.js'

// The foot of the travel page: a gold mine to play in. Swing the pickaxe at a gem until it comes loose, and it lands in the cart.
// Each kind of stone found writes a line in the Field Log. A full cart rolls away down the tunnel, and that is the end, unless you mine again.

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

/* The mine: looking down the tunnel, drawn 1600 x 980. Phones see the middle half, with the gems moved into it. */
const ROCKS = range(273, (i) => {
  const [col, row] = [i % 21, Math.floor(i / 21)]
  const [x, y] = [col * 82 - 20 + noise(i + 60) * 50, 110 + row * 52 + noise(i + 90) * 40]
  const rich = noise(i + 7)
  return { d: lump(x, y, 40 + noise(i + 30) * 26, i * 3 + 2), shine: lump(x - 12, y - 12, 17, i * 3 + 5), rich: rich > 0.62, color: rich > 0.9 ? '#8a7345' : rich > 0.62 ? '#5d554b' : rich > 0.3 ? '#4b4743' : '#3e3b39' }
})
// Gems in the walls: middle x and y, size and turn. Two of every stone, the nth here being stone n % 9; the first is the one a visitor is pointed to.
const WIDE = [
  [500, 500, 70, 8], [85, 250, 92, -14], [240, 370, 84, 18], [90, 520, 96, 10], [255, 640, 80, -20], [370, 230, 76, 12], [385, 385, 68, -8], [415, 660, 70, 16], [540, 225, 68, -16],
  [700, 215, 64, 20], [880, 220, 70, -6], [1060, 235, 70, 14], [1110, 430, 68, -10], [1230, 290, 82, -12], [1250, 560, 78, 10], [1400, 420, 92, 20], [1500, 235, 90, -16], [1490, 640, 94, 8],
]
const NARROW = [
  [530, 500, 68, 8], [450, 215, 70, -14], [450, 335, 68, 18], [448, 455, 72, 10], [450, 600, 68, -20], [530, 395, 60, 12], [535, 610, 60, -8], [545, 225, 62, 16], [645, 215, 62, -16],
  [750, 200, 64, 20], [855, 212, 62, -6], [958, 205, 64, 14], [1060, 225, 66, -10], [1152, 215, 68, -12], [1070, 400, 64, 10], [1150, 330, 68, 20], [1150, 460, 70, -16], [1080, 520, 62, 8],
]
const TOTAL = WIDE.length
const phone = window.matchMedia('(max-width: 699px)')
const onPhone = (notify) => {
  phone.addEventListener('change', notify)
  return () => phone.removeEventListener('change', notify)
}
const Lantern = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cy="46" r="150" fill="url(#mine-glow)" />
    <path d="M0 0V22M-13 34Q0 8 13 34" fill="none" stroke="#2a1a10" strokeWidth="4" />
    <path d="M-13 34H13L17 66H-17Z" fill="#ffe9a3" /><path d="M0 40Q9 52 0 62Q-9 52 0 40Z" fill="#ff9d3c" />
    <path d="M-17 30H17V37H-17ZM-20 64H20V73H-20Z" fill="#2a1a10" />
  </g>
)

/** The stone in the nth place of a cartload: the same places in the wall, other stones. */
const stoneAt = (n, load) => (n + load * 2) % STONES.length

// What has been found so far is kept for the next visit
const KEY = 'mine'
const saved = () => {
  try {
    const { cart, log, load } = JSON.parse(localStorage.getItem(KEY))
    const upTo = (list, size) => [...new Set(list)].filter((n) => Number.isInteger(n) && n >= 0 && n < size)
    return { cart: upTo(cart, TOTAL), log: upTo(log, STONES.length), load: Number.isInteger(load) && load > 0 ? load : 0 }
  } catch {
    return { cart: [], log: [], load: 0 } // nothing yet, or storage is blocked
  }
}

const hitsNeeded = (size) => (size >= 90 ? 3 : size >= 64 ? 2 : 1)

// Where each gem comes to rest in the cart: rows that narrow into a heap
const SLOTS = [6, 5, 4, 3].flatMap((count, row) => range(count, (i) => ({ x: 800 + (i - (count - 1) / 2) * 35 + (noise(row * 9 + i) - 0.5) * 8, y: 642 - row * 25, turn: (noise(row * 5 + i + 3) - 0.5) * 70 })))

const place = (x, y, turn, size) => `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size / 100}) translate(-50px, -50px)`
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const hollow = (n, r) => lump(50, 50, r, n * 7 + 4)

/** A gem in the rock, the cracks around it, and the hole it leaves. */
const Buried = ({ gem: [x, y, size, turn, stone], n, hits, gone, fresh, onKey }) => {
  const [cut, color] = STONES[stone]
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 100}) translate(-50 -50)`}
      {...(!gone && { 'data-gem': n, className: 'mine-gem', role: 'button', tabIndex: 0, 'aria-label': `Gem ${n + 1}`, onKeyDown: onKey })}
    >
      {/* Never a smaller target than a fingertip, even on a phone */}
      {!gone && <circle className="mine-target" cx="50" cy="50" r={Math.max(54, 4600 / size)} />}
      {hits > 0 && !gone && (
        <path
          d={`M50 50L4 -4L-22 -8M50 50L104 14L116 -10${hits > 1 ? 'M50 50L98 98L126 104M50 50L10 100L6 124' : ''}`}
          fill="none" stroke="#191815" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round"
        />
      )}
      {gone ? (
        <>
          <path d={hollow(n, 58)} fill="#57493c" stroke="#231c17" strokeWidth="4" strokeLinejoin="round" />
          <path d={hollow(n, 46)} transform="translate(-3 -4)" fill="#30271f" />
          <path d={hollow(n, 32)} transform="translate(-5 -7)" fill="#1b1511" />
        </>
      ) : (
        // A pale halo, then a dark edge, so it stands clear of the rock
        <>
          <path d={CUTS[cut][0]} fill="none" stroke="#e8e2d5" strokeOpacity="0.9" strokeWidth="20" strokeLinejoin="round" />
          <path d={CUTS[cut][0]} fill="#191815" stroke="#191815" strokeWidth="11" strokeLinejoin="round" />
        </>
      )}
      {!gone && <g className={fresh ? 'mine-fresh' : undefined} style={{ animationDelay: `${n * 45}ms` }}><g data-shake><Facets cut={cut} color={color} /></g></g>}
    </g>
  )
}

/** A gem that has come loose: it arcs over from the wall and drops into the cart. */
const Collected = ({ gem: [x, y, size, turn, stone], slot }) => {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (calm()) return
    const top = Math.min(y, slot.y) - 130
    const lift = (y + slot.y) / 2 - top
    const flight = ref.current.animate(range(17, (i) => {
      const k = i / 16
      return { transform: place(x + (slot.x - x) * k, y + (slot.y - y) * k - lift * 4 * k * (1 - k), turn + (slot.turn + 360 - turn) * k, size + (50 - size) * k) }
    }), { duration: 750 })
    return () => flight.cancel()
  }, [x, y, size, turn, slot])
  const [cut, color] = STONES[stone]
  return <g ref={ref} style={{ transform: place(slot.x, slot.y, slot.turn, 50) }}><Facets cut={cut} color={color} /></g>
}

/** Splinters of gold, thrown out by a blow. */
const Chips = ({ x, y, seed }) => {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (calm()) return
    const flights = [...ref.current.children].map((chip, i) => {
      const [dx, up] = [(noise(seed + i) - 0.5) * 190, 30 + noise(seed + i + 20) * 80]
      return chip.animate(range(9, (j) => {
        const k = j / 8
        return { transform: `translate(${x + dx * k}px, ${y - up * 4 * k * (1 - k) + 130 * k * k}px) rotate(${dx * 4 * k}deg)`, opacity: 1 - k ** 3 }
      }), { duration: 520, delay: 70 })
    })
    return () => flights.forEach((flight) => flight.cancel())
  }, [x, y, seed])
  return <g ref={ref} pointerEvents="none">{range(9, (i) => <path key={i} d={lump(0, 0, 5 + noise(seed + i + 40) * 8, i + 1)} fill={['#c9a65a', '#8a7345', '#5d554b'][i % 3]} stroke="#4a2b0c" strokeWidth="1.5" opacity="0" />)}</g>
}

// Drawn from the foot of its handle
const Pickaxe = () => (
  <>
    <path d="M-7 0L-5 -205H7L9 0Z" fill="#a87443" stroke="#2f1a0e" strokeWidth="4" />
    <path d="M-88 -158Q-50 -212 0 -214Q50 -212 88 -158Q46 -184 0 -184Q-46 -184 -88 -158Z" fill="#b9bfcb" stroke="#23252e" strokeWidth="5" strokeLinejoin="round" />
  </>
)

/** Marks the exact spot the pickaxe will hit. */
const Aim = () => (
  <g fill="none" strokeLinecap="round">
    {[['#191815', 11], ['#e8e2d5', 5]].map(([color, w]) => <path key={color} d="M-24 0A24 24 0 1 1 24 0A24 24 0 1 1 -24 0M0 -36V-16M0 36V16M-36 0H-16M36 0H16" stroke={color} strokeWidth={w} />)}
    <circle r="5" fill="#ae4320" stroke="#e8e2d5" strokeWidth="2" />
  </g>
)

/** Points a first visitor at a gem, until one has been mined. The tag lies over the tunnel, where it hides nothing. */
const StrikeHere = ({ at: [x, y, size] }) => (
  <g transform={`translate(${x} ${y})`} pointerEvents="none">
    <circle className="mine-pulse" r={size * 0.8} fill="none" stroke="#f08a62" strokeWidth="4" />
    <path d={`M${-size * 0.98} 0h16M0 ${-size * 0.98}v16M0 ${size * 0.98}v-16M${size * 0.98} 0h-16`} stroke="#f08a62" strokeWidth="5" />
    <g className="mine-hint" transform={`translate(${size + 6} 0)`}>
      <path d="M0 0L16 -21H203V21H16Z" fill="#e8e2d5" stroke="#191815" strokeWidth="3" strokeLinejoin="round" />
      <text x="27" y="8" className="mine-tag">Strike here</text>
    </g>
  </g>
)

// The rails meet at 800, 627, so a cart that shrinks towards that point runs along them into the dark
const along = (k, opacity) => ({ transform: `translate(${800 * (1 - k)}px, ${627 * (1 - k)}px) scale(${k})`, opacity })
const ROLL_OUT = [along(1, 1), along(0.36, 1), along(0.24, 0)]
const ROLL_IN = [along(0.24, 0), along(0.36, 1), along(1, 1)]

// Nothing here changes while the game is played
const ROCK = (
  <>
    <defs>
      <radialGradient id="mine-glow"><stop stopColor="#ffd98a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffb648" stopOpacity="0" /></radialGradient>
      <radialGradient id="mine-shade" gradientUnits="userSpaceOnUse" cx="800" cy="480" r="900" gradientTransform="translate(0 144) scale(1 0.7)"><stop offset="0.35" stopColor="#0f0c16" stopOpacity="0" /><stop offset="1" stopColor="#0f0c16" stopOpacity="0.72" /></radialGradient>
      <linearGradient id="mine-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2a2420" /><stop offset="1" stopColor="#53463a" /></linearGradient>
    </defs>
    <path d="M0 110H1600V980H0Z" fill="#2b2826" />
    {ROCKS.map(({ d, shine, rich, color }) => <g key={d}><path d={d} fill={color} stroke="#262321" strokeWidth="3" />{rich && <path d={shine} fill="#fff" fillOpacity="0.1" />}</g>)}
    <path d="M0 60H1600V980H0Z" fill="url(#mine-shade)" style={{ mixBlendMode: 'multiply' }} />
  </>
)
const TUNNEL = (
  <>
    {/* The tunnel, going on into the dark, and the floor */}
    <path d="M622 712L630 420L668 330L745 292H855L932 330L970 420L978 712Z" fill="#2b170d" />
    <path d="M690 690L696 470L728 408L800 388L872 408L904 470L910 690Z" fill="#0d0708" />
    <path d="M690 690H910L978 712L1190 760L1600 830V980H0V830L410 760L622 712Z" fill="url(#mine-floor)" />
    {range(9, (i) => { const k = (i / 6) ** 1.6; const y = 700 + k * 185; const w = 62 + k * 190; return <path key={i} d={`M${800 - w} ${y}H${800 + w}L${800 + w * 1.04} ${y + 6 + k * 15}H${800 - w * 1.04}Z`} fill="#2f1a0e" /> })}
    <path d="M764 690H770L629 980H601ZM830 690H836L999 980H971Z" fill="#a9a3a8" />
    {/* Timber */}
    <g fill="#7a4a24" stroke="#2f1a0e" strokeWidth="5" strokeLinejoin="round">
      <path d="M606 728L614 330H654L650 728ZM950 728L946 330H986L994 728Z" />
      <path d="M572 290L1028 284L1032 336L570 342Z" />
      <path d="M652 420L720 340H752L652 460ZM948 420L880 340H848L948 460Z" />
    </g>
    <path d="M590 308L1010 302M600 326L880 321M628 360L624 700M966 360L974 700" fill="none" stroke="#a87443" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
    <Lantern x={690} y={340} /><Lantern x={910} y={340} />
  </>
)
const CART = (
  <>
    <path d="M686 662H914L888 790H712Z" fill="#24446b" stroke="#111c2b" strokeWidth="6" strokeLinejoin="round" />
    <path d="M676 652H924V676H676Z" fill="#40699a" stroke="#111c2b" strokeWidth="5" strokeLinejoin="round" />
    <path d="M756 680L764 786M844 680L836 786" stroke="#1a3352" strokeWidth="9" />
    {[704, 730, 800, 870, 896].map((x) => <circle key={x} cx={x} cy="664" r="4" fill="#23252e" />)}
    {[734, 866].map((x) => <g key={x}><circle cx={x} cy="800" r="27" fill="#3c404c" stroke="#23252e" strokeWidth="6" /><circle cx={x} cy="800" r="9" fill="#a9a3a8" /></g>)}
  </>
)

export default function Mine() {
  const [start] = useState(saved)
  const [hits, setHits] = useState({}) // blows each gem has taken
  const [cart, setCart] = useState(start.cart) // gems, in the order they were mined
  const [log, setLog] = useState(start.log) // the kinds of stone ever found
  const [blow, setBlow] = useState(null) // the last one: where, and which
  const [load, setLoad] = useState(start.load) // how many carts have gone
  const [done, setDone] = useState(start.cart.length === TOTAL) // the full cart has rolled away
  const [held, setHeld] = useState(false)
  const narrow = useSyncExternalStore(onPhone, () => phone.matches)
  const svg = useRef(null)
  const pick = useRef(null)
  const swing = useRef(null)
  const cartRef = useRef(null)
  const train = useRef(null)
  const rolling = useRef(false) // while a cart is on its way out or in
  const arrived = useRef(start.load) // the last cart that rolled in
  const rest = useRef(0)

  const spots = narrow ? NARROW : WIDE
  const gemAt = (n) => [...spots[n], stoneAt(n, load)]
  const full = cart.length === TOTAL

  useEffect(() => () => clearTimeout(rest.current), [])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ cart, log, load })) } catch { /* storage is blocked: it lasts until the page closes */ }
  }, [cart, log, load])

  // Once the last gem has landed, the cart rolls away
  useEffect(() => {
    if (!full || done) return
    rolling.current = true
    let timer = setTimeout(() => {
      if (!calm()) train.current.animate(ROLL_OUT, { duration: 1500, easing: 'ease-in', fill: 'forwards' })
      timer = setTimeout(() => setDone(true), calm() ? 0 : 1500)
    }, 1000)
    return () => { clearTimeout(timer); rolling.current = false }
  }, [full, done])

  useLayoutEffect(() => {
    if (arrived.current === load) return
    arrived.current = load
    const cartload = train.current
    cartload.getAnimations().forEach((animation) => animation.cancel())
    if (calm()) return
    rolling.current = true
    const arrival = cartload.animate(ROLL_IN, { duration: 1300, easing: 'ease-out' })
    arrival.onfinish = () => { rolling.current = false }
    return () => arrival.cancel()
  }, [load])

  /** Fills the wall again. The log keeps what was found, unless it is wiped too. */
  const refill = (wipe) => {
    setHits({})
    setCart([])
    setBlow(null)
    setDone(false)
    setLoad(wipe ? 0 : load + 1)
    if (wipe) setLog([])
    svg.current.focus({ preventScroll: true })
  }

  const pointOf = (e) => {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse())
    return [x, y]
  }
  /** Takes up the pickaxe, with its point at x, y. */
  const hold = (x, y) => {
    clearTimeout(rest.current)
    pick.current.setAttribute('transform', `translate(${x + 88} ${y + 158})`)
    setHeld(true)
  }

  const strike = (x, y, target) => {
    hold(x, y)
    if (!calm()) swing.current.animate([{ transform: 'rotate(38deg)' }, { transform: 'rotate(-4deg)', offset: 0.35 }, { transform: 'rotate(38deg)' }], { duration: 260, easing: 'ease-in' })
    setBlow((last) => ({ x, y, seed: (last?.seed ?? 0) + 13 }))
    if (!target || rolling.current) return
    const n = Number(target.dataset.gem)
    const taken = (hits[n] ?? 0) + 1
    setHits({ ...hits, [n]: taken })
    if (taken < hitsNeeded(spots[n][2])) {
      if (!calm()) target.querySelector('[data-shake]').animate([0, -6, 5, -3, 0].map((dx) => ({ transform: `translate(${dx}px, ${-dx / 2}px)` })), { duration: 200, delay: 80 })
      return
    }
    setCart([...cart, n])
    const stone = stoneAt(n, load)
    if (!log.includes(stone)) setLog([...log, stone])
    if (!calm()) cartRef.current.animate([0, 7, -3, 0].map((dy) => ({ transform: `translateY(${dy}px)` })), { duration: 260, delay: 720 })
  }
  // A finger or a key lets go of the pickaxe after each blow; a mouse carries it until it leaves
  const letGo = () => { rest.current = setTimeout(() => setHeld(false), 900) }

  const onClick = (e) => {
    strike(...pointOf(e), e.target.closest('[data-gem]'))
    if (e.nativeEvent.pointerType !== 'mouse') letGo()
  }
  const onKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const target = e.currentTarget
    const n = Number(target.dataset.gem)
    const last = (hits[n] ?? 0) + 1 >= hitsNeeded(spots[n][2])
    // The gem is about to leave the wall, so move on to the next one
    if (last) ((target.parentElement.querySelector(`[data-gem="${n}"] ~ [data-gem]`) ?? target.parentElement.querySelector(`[data-gem]:not([data-gem="${n}"])`))?? svg.current).focus({ preventScroll: true })
    strike(spots[n][0], spots[n][1], target)
    letGo()
  }

  return (
    <div className="mine">
      <div className="mine-bar">
        <p className="mine-count">Gems Mined: <strong>{cart.length}</strong> / {TOTAL}</p>
        <span className="mine-meter" aria-hidden="true"><span style={{ transform: `scaleX(${cart.length / TOTAL})` }} /></span>
        {log.length > 0 && <button type="button" className="mine-reset" onClick={() => refill(true)}>Start over</button>}
      </div>
      <div className="mine-frame"><svg
        ref={svg} viewBox={narrow ? '400 130 800 850' : '0 130 1600 850'} role="group" tabIndex={-1} aria-label="A gold mine. Mine the gems out of its walls and into the cart."
        onClick={onClick}
        onPointerMove={(e) => e.pointerType === 'mouse' && hold(...pointOf(e))}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHeld(false)}
      >
        {ROCK}
        <g>{spots.map((_, n) => <Buried key={`${load} ${n}`} gem={gemAt(n)} n={n} fresh={load > start.load} hits={hits[n] ?? 0} gone={cart.includes(n)} onKey={onKey} />)}</g>
        {TUNNEL}
        <g ref={train} visibility={done ? 'hidden' : undefined}>
          <g pointerEvents="none">{cart.map((n, i) => <Collected key={n} gem={gemAt(n)} slot={SLOTS[i]} />)}</g>
          <g ref={cartRef}>{CART}</g>
        </g>
        <g pointerEvents="none">
          {spots.map(([x, y], n) => n % 3 === 0 && !cart.includes(n) && <Glint key={n} x={x - 8} y={y - 16} size={17} delay={n * 0.5} />)}
        </g>
        {!load && !cart.length && <StrikeHere at={spots[0]} />}
        {blow && <Chips key={blow.seed} {...blow} />}
        {!held && <g transform="translate(1062 800) rotate(-14)" pointerEvents="none"><Pickaxe /></g>}
        <g ref={pick} visibility={held ? 'visible' : 'hidden'} pointerEvents="none"><g ref={swing} style={{ transform: 'rotate(38deg)' }}><Pickaxe /></g><g transform="translate(-88 -158)"><Aim /></g></g>
      </svg></div>
      <div className="mine-foot">
        <p role="status">{done ? 'Every gem is out of the wall.' : full ? 'Cart full! Off it goes.' : cart.length ? `Last found: ${GEMS[stoneAt(cart.at(-1), load)].stone}` : 'Aim at a gem and hit it with the pickaxe. Big ones take a few blows.'}</p>
        {done && <button type="button" className="button button-primary" onClick={() => refill(false)}>Mine again</button>}
      </div>

      <section className="field-log" aria-labelledby="field-log">
        <header>
          <h4 id="field-log">Field Log</h4>
          <p>{log.length === GEMS.length ? 'Log complete' : `${log.length} of ${GEMS.length} stones identified`}</p>
        </header>
        <ol>
          {GEMS.map(({ name, stone, text }, i) => {
            const found = log.includes(i)
            return (
              <li key={stone} data-found={found}>
                <span className="log-no">{String(i + 1).padStart(2, '0')}</span>
                {found ? <div><h5>{name}</h5><p className="log-stone">{stone}</p><p>{text}</p></div> : <p>Not yet found</p>}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
