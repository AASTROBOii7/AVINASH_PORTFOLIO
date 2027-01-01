import { useEffect, useId, useRef } from 'react'
import { useReducedMotion, useScroll, useSpring } from 'framer-motion'

const PLANE = [
  'M3 -4L-5 -11H-1L9 -4Z', // far wing
  'M-20 -2L-26 -14H-20L-10 -4Z', // fin
  'M-23 -1C-22 -3 -18 -4 -14 -4H12C18 -4 22 -1 23 1C22 4 18 4.5 12 4.5H-10C-16 4.5 -21 2 -23 -1Z', // body
  'M-17 0L-25 5H-20L-11 1Z', // tailplane
  'M4 1L-10 13H-4L11 1Z', // near wing
]

/** A plane that scrolling flies along `route`, from one of the two `offset`s to the other, leaving a dotted trail. */
function Flight({ route, offset, size, box, fades, children, ...rest }) {
  const mask = useId()
  const ref = useRef(null)
  const line = useRef(null)
  const plane = useRef(null)
  const flown = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 34, restDelta: 0.0005 })

  useEffect(() => {
    const length = line.current.getTotalLength()
    const fly = (progress) => {
      const at = Math.min(1, Math.max(0, progress)) * length
      const { x, y } = line.current.getPointAtLength(at)
      const a = line.current.getPointAtLength(Math.max(0, at - 2))
      const b = line.current.getPointAtLength(Math.min(length, at + 2))
      const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI
      plane.current.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size})`)
      if (fades) plane.current.style.opacity = Math.min(1, at / 50)
      flown.current.setAttribute('stroke-dashoffset', (length - at).toFixed(1))
    }
    flown.current.setAttribute('stroke-dasharray', `${length} ${length}`)
    fly(still ? 1 : smooth.get())
    return still ? undefined : smooth.on('change', fly)
  }, [smooth, still, size, fades])

  return (
    <div ref={ref} aria-hidden="true" {...rest}>
      <svg fill="none" viewBox={box} preserveAspectRatio="xMidYMid slice">
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="-20" width="1200" height="240">
          <path ref={flown} d={route} stroke="#fff" strokeWidth="8" />
        </mask>
        {children}
        <path ref={line} d={route} strokeOpacity="0.25" strokeDasharray="1 7" strokeLinecap="round" />
        <path d={route} mask={`url(#${mask})`} stroke="var(--terracotta)" strokeWidth="1.8" strokeDasharray="1 7" strokeLinecap="round" />
        <g ref={plane} className="plane">
          {PLANE.map((d, i) => <path key={d} d={d} fill={i === 1 ? 'var(--terracotta)' : 'var(--bg)'} />)}
          <path d="M-9 -1H11" strokeDasharray="1.2 2.4" />
          <path d="M16.5 -2.6L19.5 -0.6H16Z" fill="var(--blueprint)" />
        </g>
      </svg>
    </div>
  )
}

const CLOUDS = [
  'M40 92H104A11 11 0 0 0 99 71A17 17 0 0 0 67 66A14 14 0 0 0 46 74A9.5 9.5 0 0 0 40 92Z',
  'M286 168H372A13 13 0 0 0 366 143A21 21 0 0 0 327 136A17 17 0 0 0 300 147A11 11 0 0 0 286 168Z',
  'M300 34H342A7 7 0 0 0 339 21A11 11 0 0 0 318 18A9 9 0 0 0 305 23A6 6 0 0 0 300 34Z',
]

export function PlaneLoop() {
  return (
    <Flight
      className="edu-plane" fades box="0 0 440 200" size={2.3} offset={['start 0.7', 'start 0']}
      route="M6 168C90 176 150 150 196 108S262 34 214 34S170 104 236 112S330 96 372 74"
    >
      {CLOUDS.map((d) => <path key={d} d={d} strokeOpacity="0.3" fill="var(--bg)" fillOpacity="0.5" />)}
    </Flight>
  )
}

const pin = (x) => `M${x} 70L${x - 6.2} 59A7.5 7.5 0 1 1 ${x + 6.2} 59Z`

// Kota, with its fort by the river, to Madras, with its temple tower by the sea; the pins stand under the two cards
export function KotaToMadras() {
  return (
    <Flight className="edu-route" box="0 0 1200 80" size={1} offset={['start 1', 'start 0.45']} route="M352 46Q596 -10 832 42">
      <path d="M0 70H924M0 75Q12 72.5 24 75T48 75T72 75T96 75T120 75T144 75T168 75T192 75T216 75T240 75T264 75T288 75" strokeOpacity="0.28" />
      <path d="M924 70Q931 66 938 70T952 70T966 70T980 70T994 70T1008 70T1022 70T1036 70T1050 70T1064 70T1078 70T1092 70T1106 70T1120 70T1134 70T1148 70T1162 70T1176 70T1190 70T1204 70M950 75Q957 71 964 75T978 75T992 75T1006 75T1020 75T1034 75T1048 75T1062 75T1076 75" strokeOpacity="0.28" />
      <g strokeOpacity="0.6">
        <path d="M272 70V50H276V47H280V50H284V47H288V50H300V47H304V50H308V47H312V50H316V70M289 70V62A5 5 0 0 1 299 62V70M272 50V44A5 5 0 0 1 282 44V47M306 47V44A5 5 0 0 1 316 44V50M277 39V36M311 39V36M287 47V42A7 7 0 0 1 301 42V47M294 35V31" />
        <path d="M886 70L891 36H911L916 70M888.5 53H913.500M887.3 61H914.700M889.7 45H912.300M891 36Q891 31 896 31H906Q911 31 911 36M896 31V28M901 31V27M906 31V28M897 70V64H905V70" />
      </g>
      <path d={pin(330)} fill="var(--blueprint)" stroke="none" />
      <path d={pin(870)} fill="var(--terracotta)" stroke="none" />
      <path d="M327.8 55a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0M867.8 55a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0" fill="var(--surface)" stroke="none" />
    </Flight>
  )
}
