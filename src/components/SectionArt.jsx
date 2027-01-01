import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useReducedMotion, useScroll, useSpring } from 'framer-motion'

const SPRING = { stiffness: 220, damping: 34, restDelta: 0.0005 }
const clamp = (v) => Math.min(1, Math.max(0, v))

/** Calls `move` with how far the page has scrolled `ref` between the two `offset`s, from 0 to 1. */
function useScrolled(ref, offset, move, still) {
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const smooth = useSpring(scrollYProgress, SPRING)
  const latest = useRef(move)
  useEffect(() => {
    latest.current = move
    move(still ?? smooth.get())
  })
  useEffect(() => (still === undefined ? smooth.on('change', (p) => latest.current(p)) : undefined), [smooth, still])
}

/** Where `el` sits in `root` before any transform, so cards still sliding in don't throw it off. */
function boxIn(el, root) {
  let x = 0
  let y = 0
  for (let at = el; at && at !== root; at = at.offsetParent) { x += at.offsetLeft; y += at.offsetTop }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

/**
 * Lines around a section that scrolling draws. `plan` gets the section's size and returns the lines,
 * [{ d, from, to, tip, marks: [{ upTo, node }] }]: a mark appears once the line has been drawn as far as the path `upTo`.
 */
function Lines({ plan, offset, wide }) {
  const ref = useRef(null)
  const svg = useRef(null)
  const [size, setSize] = useState(null)
  const still = useReducedMotion()

  useLayoutEffect(() => {
    const section = ref.current.parentElement
    const measure = () => {
      setSize({ w: section.offsetWidth, h: section.offsetHeight, margin: (document.documentElement.clientWidth - section.offsetWidth) / 2, section })
    }
    const watch = new ResizeObserver(measure)
    watch.observe(section)
    watch.observe(document.documentElement)
    return () => watch.disconnect()
  }, [])

  const lines = size ? plan({ ...size, wide }) : []
  const draw = (progress) => {
    svg.current?.querySelectorAll('[data-line]').forEach((g) => {
      const path = g.querySelector('path')
      const length = Number(g.dataset.length) || path.getTotalLength()
      const { from, to } = g.dataset
      const at = clamp((progress - from) / (to - from)) * length
      path.style.strokeDasharray = `${length} ${length}`
      path.style.strokeDashoffset = length - at
      const tip = g.querySelector('[data-tip]')
      if (tip) {
        const { x, y } = path.getPointAtLength(at)
        tip.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
        tip.style.opacity = at > 1 && at < length - 1 ? 1 : 0
      }
      g.querySelectorAll('[data-up-to]').forEach((mark) => {
        if (!mark.reach) {
          const part = document.createElementNS('http://www.w3.org/2000/svg', 'path')
          part.setAttribute('d', mark.dataset.upTo)
          mark.reach = part.getTotalLength()
        }
        mark.style.opacity = clamp((at - mark.reach + 2) / Math.min(36, Math.max(2, length - mark.reach + 2)))
      })
    })
  }
  useScrolled(ref, offset, draw, still ? 1 : undefined)

  return (
    <div ref={ref} className="lines" aria-hidden="true">
      <svg ref={svg} fill="none">
        {lines.map(({ d, from = 0, to = 1, tip, marks = [], ...rest }, i) => (
          <g key={`${i}-${d}`} data-line data-from={from} data-to={to} {...rest}>
            <path d={d} />
            {marks.map(({ upTo, node }) => <g key={upTo} data-up-to={upTo}>{node}</g>)}
            {tip && <g data-tip><circle r="7" fill="var(--terracotta)" fillOpacity="0.18" stroke="none" /><circle r="3" fill="var(--terracotta)" stroke="none" /></g>}
          </g>
        ))}
      </svg>
    </div>
  )
}

/* About: one line that turns into the things the words are about ---------- */

const PEAKS = 'l19 -17l7 5l20 -29l12 14l7 -5l26 32' // 91 wide, 46 high
const ZIGZAG = 'l7 4l-14 8l14 8l-14 8l14 8l-14 8l7 4'

function aroundAbout({ w, h, wide, margin }) {
  if (!wide) {
    // No room at the sides of a phone: a strip along the foot instead
    const y = h - 16
    const start = `M0 ${y}H${w * 0.14}`
    const people = `${start}l13 -11l5 3l14 -19l8 9l5 -3l18 21H${w * 0.58}`
    return [{
      d: `${people}a14 14 0 0 1 28 0a17 17 0 0 1 34 0a14 14 0 0 1 28 0H${w}`, tip: true,
      marks: [
        { upTo: `${start}l13 -11l5 3l14 -19`, node: <path d={`M${w * 0.14 + 32} ${y - 27}v-8l7 2.5l-7 2.5`} stroke="var(--terracotta)" /> },
        { upTo: `${people}a14 14 0 0 1 28 0a17 17 0 0 1 34 0`, node: <Heads xs={[w * 0.58 + 14, w * 0.58 + 45, w * 0.58 + 76]} y={y} /> },
      ],
    }]
  }
  const out = Math.min(76, margin * 0.5)
  const [left, right, top, foot] = [-out, w + out, 62, h - 34]
  const peaks = `M${w * 0.36} ${top}H${w * 0.47}`
  const planet = `${peaks}${PEAKS}H${w * 0.8}`
  const resistor = `${planet}a16 16 0 1 1 32 0a16 16 0 1 1 -32 0a16 16 0 0 1 32 0H${right - 16}a16 16 0 0 1 16 16V${h * 0.42}`
  const people = `${resistor}${ZIGZAG}V${foot - 16}a16 16 0 0 1 -16 16H${w * 0.82}`
  const chip = `${people}a16 16 0 0 0 -32 0a20 20 0 0 0 -40 0a16 16 0 0 0 -32 0H${w * 0.3}`
  const cx = w * 0.3 - 18
  const coil = `${chip}v-18h-36v18H${left + 16}a16 16 0 0 1 -16 -16V${h * 0.68}`
  const bulb = `${coil}${'a8 8 0 0 1 0 -16'.repeat(4)}V${h * 0.36}`
  const by = h * 0.36
  return [{
    d: `${bulb}h-5v-7a13 13 0 1 1 10 0v7h-5`, tip: true,
    marks: [
      { upTo: `${peaks}l19 -17l7 5l20 -29`, node: <path d={`M${w * 0.47 + 46} ${top - 41}v-10l9 3.500l-9 3.5`} stroke="var(--terracotta)" /> },
      { upTo: `${planet}a16 16 0 1 1 32 0a16 16 0 1 1 -32 0`, node: <ellipse cx={w * 0.8 + 16} cy={top} rx="27" ry="7" transform={`rotate(-20 ${w * 0.8 + 16} ${top})`} stroke="var(--terracotta)" /> },
      { upTo: `${people}a16 16 0 0 0 -32 0a20 20 0 0 0 -40 0`, node: <Heads xs={[w * 0.82 - 16, w * 0.82 - 52, w * 0.82 - 88]} y={foot} big={4} /> },
      {
        upTo: `${chip}v-18h-36`,
        node: (
          <>
            <path d={`M${cx + 18} ${foot}v16h-36v-16M${cx - 10} ${foot - 18}v-6m10 6v-6m10 6v-6M${cx - 10} ${foot + 16}v6m10 -6v6m10 -6v6`} />
            <rect x={cx - 8} y={foot - 9} width="16" height="16" rx="2" fill="var(--terracotta)" fillOpacity="0.2" stroke="var(--terracotta)" />
          </>
        ),
      },
      {
        upTo: `${bulb}h-5v-7a13 13 0 1 1 10 0v7h-5`,
        node: (
          <>
            <circle cx={left} cy={by - 19} r="12" fill="var(--terracotta)" fillOpacity="0.4" stroke="none" />
            <path d={`M${left - 4} ${by - 8}v-9l4 4l4 -4v9M${left} ${by - 38}v-7M${left - 14} ${by - 33}l-5 -5M${left + 14} ${by - 33}l5 -5`} stroke="var(--terracotta)" />
          </>
        ),
      },
    ],
  }]
}

const Heads = ({ xs, y, big = 3 }) => xs.map((x, i) => (
  <circle key={x} cx={x} cy={y - (i === 1 ? 24 + big : 22)} r={i === 1 ? 7 : 5.5} fill={i === 1 ? 'var(--terracotta)' : 'var(--bg)'} stroke={i === 1 ? 'none' : undefined} />
))

/** Whether the window is at least this wide, kept up to date. */
function useWide(pixels) {
  const query = `(min-width: ${pixels}px)`
  const watch = useCallback((notify) => {
    const list = matchMedia(query)
    list.addEventListener('change', notify)
    return () => list.removeEventListener('change', notify)
  }, [query])
  return useSyncExternalStore(watch, () => matchMedia(query).matches)
}

export function AboutLine() {
  const wide = useWide(960)
  // The strip on a phone is at the very end of a tall section, so there it is the end that counts
  return <Lines key={wide} plan={aroundAbout} wide={wide} offset={wide ? ['start 0.7', 'start 90px'] : ['end 1', 'end 0.55']} />
}

/* Skills: tracks of a circuit board, one bundle for each end of each row --- */

function toSkills({ w, h, margin, section }) {
  const lines = []
  section.querySelectorAll('.bubble-row').forEach((row, r) => {
    const items = [...row.children].map((li) => {
      const disc = boxIn(li.firstElementChild, section)
      const name = boxIn(li.lastElementChild, section)
      return { from: Math.min(disc.x, name.x), to: Math.max(disc.x + disc.w, name.x + name.w), y: disc.y + disc.h / 2 }
    })
    for (const side of [-1, 1]) {
      const end = side < 0 ? Math.min(...items.map((i) => i.from)) : Math.max(...items.map((i) => i.to))
      const { y } = side < 0 ? items[0] : items.at(-1)
      const edge = side < 0 ? -margin * 0.6 : w + margin * 0.6
      const room = side < 0 ? end - edge : edge - end
      if (room < 110) continue // no space beside the icons, as on a phone
      // The left side comes two from the top and one from the foot, the right side the other way round
      const down = r === 0 || (r === 1 && side < 0) ? 1 : -1
      const start = down > 0 ? 0 : h
      const lane = r === 1 ? 0 : 42 // keeps two bundles on the same side apart
      const bend = 26
      ;[[0, room - 26], [13, room * 0.62], [-13, room * 0.44]].forEach(([shift, reach], i) => {
        const x = edge - side * (lane + 13 + shift)
        const level = y - down * shift
        const stop = edge - side * Math.max(reach, lane + 13 + shift + bend + 14)
        const d = `M${x} ${start}V${level - down * bend}l${-side * bend} ${down * bend}H${stop}`
        lines.push({
          d, from: r * 0.12 + i * 0.05, to: 0.62 + r * 0.12 + i * 0.05, tip: i === 0, strokeOpacity: i ? 0.4 : 0.8,
          marks: [{ upTo: d, node: <circle cx={stop - side * 4} cy={level} r={i ? 3.5 : 5} stroke={i ? undefined : 'var(--terracotta)'} fill={i ? 'none' : 'var(--terracotta)'} fillOpacity="0.25" /> }],
        })
      })
    }
  })
  return lines
}

export const SkillTracks = () => <Lines plan={toSkills} offset={['start 0.41', 'start -0.12']} />

/* Projects: a conveyor belt that puts gadgets together -------------------- */

// Seen from the front and a little above: u runs level along the belt, v across it towards the viewer, and up is in
// the drawing's own units. A gadget is 2 by 2
const spot = (u, v, up = 0) => [u * 62 - v * 28, v * 22 - up]
const shape = (...spots) => `M${spots.map((s) => spot(...s).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`
const slab = (u0, v0, u1, v1, up = 0) => shape([u0, v0, up], [u1, v0, up], [u1, v1, up], [u0, v1, up])
const slide = (u, v, up = 0) => `translate(${spot(u, v, up).map((n) => n.toFixed(2)).join(' ')})`
const during = (p, from, to) => {
  const t = clamp((p - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** A box, as the three sides that can be seen. */
function Box({ at: [u0, v0, u1, v1], from = 0, tall, fill = 'var(--surface)', ...rest }) {
  const up = from + tall
  return (
    <g fill={fill} {...rest}>
      <path d={shape([u0, v1, up], [u1, v1, up], [u1, v1, from], [u0, v1, from])} />
      <path d={shape([u1, v0, up], [u1, v1, up], [u1, v1, from], [u1, v0, from])} />
      <path d={slab(u0, v0, u1, v1, up)} />
    </g>
  )
}

// The gadget's three parts, each drawn where it ends up when the case stands on the belt
const CASE = 24
const LID = 7
const SCREWS = [[-0.86, -0.86], [0.86, -0.86], [-0.86, 0.86], [0.86, 0.86]]
const TRACE = `M${Array.from({ length: 41 }, (_, i) => {
  const u = -0.52 + i * 0.026
  return spot(u, -0.05 - Math.sin(i / 40 * Math.PI * 4) * 0.17, CASE + LID).map((n) => n.toFixed(1)).join(' ')
}).join('L')}`

const Case = () => (
  <>
    <Box at={[-1, -1, 1, 1]} tall={CASE} />
    <path d={slab(-0.9, -0.9, 0.9, 0.9, CASE)} fill="var(--line)" />
    <path d={shape([-0.35, 1, 15], [0.05, 1, 15], [0.05, 1, 8], [-0.35, 1, 8])} fill="var(--blueprint)" />
    <path d={[15, 9].map((up) => `M${spot(1, 0.5, up)}L${spot(1, -0.3, up)}`).join('')} strokeOpacity="0.5" />
  </>
)

const Board = () => (
  <>
    <Box at={[-0.82, -0.82, 0.82, 0.82]} from={CASE - 4} tall={2} fill="var(--bg)" />
    <path d={`M${spot(-0.32, 0)}L${spot(-0.62, 0)}L${spot(-0.62, 0.55)}M${spot(0.1, 0.32)}L${spot(0.1, 0.66)}L${spot(0.6, 0.66)}M${spot(0.1, -0.32)}L${spot(0.1, -0.64)}L${spot(0.6, -0.64)}`} transform={`translate(0 ${2 - CASE})`} strokeOpacity="0.5" />
    <Box at={[-0.32, -0.32, 0.32, 0.32]} from={CASE - 2} tall={4} fill="var(--terracotta)" />
    <Box at={[0.52, -0.2, 0.7, 0.25]} from={CASE - 2} tall={3} fill="var(--blueprint)" />
  </>
)

const Lid = () => (
  <>
    <Box at={[-1, -1, 1, 1]} from={CASE} tall={LID} />
    <path d={slab(-0.64, -0.56, 0.64, 0.46, CASE + LID)} fill="var(--bg)" />
    <path d={slab(-0.5, 0.62, -0.1, 0.78, CASE + LID)} strokeOpacity="0.6" />
    <ellipse cx={spot(0.5, 0.69)[0]} cy={spot(0.5, 0.69, CASE + LID)[1]} rx="5" ry="2.5" fill="var(--bg)" />
  </>
)

// Gadgets ride from the hood past three arms to the end, one stop at a time, with others following behind
const GAP = 2.6
const STOPS = 4
const END = STOPS * GAP + 1.3
const WIDE = 1.25
const ARM = 104
const LIFT = 50
const MOUTH = 1.2
const ARMS = [Board, Lid, null]
// A gadget can be seen only once it is through the mouth of the hood
const THROUGH = `M${[[MOUTH, 1.1, 0], [MOUTH, 1.1, 36], [MOUTH, -1.1, 36], [30, -1.1, 36], [30, -1.1, 0], [30, 1.1, 0]].map((s) => spot(...s).join(' ')).join('L')}Z`

export function Belt() {
  const ref = useRef(null)
  const still = useReducedMotion()
  const wide = useWide(960)
  useScrolled(ref, wide ? ['start 0.47', 'start 90px'] : ['start 0.8', 'start 0.22'], (progress) => {
    const t = progress * STOPS
    const step = Math.min(STOPS - 1, Math.floor(t))
    const now = t - step
    const ahead = step + during(now, 0, 0.5) // the stop the first gadget has got to
    const all = (name) => ref.current.querySelectorAll(`[data-${name}]`)

    all('tread').forEach((line, i) => {
      const u = -1.2 + ((i * 0.675 + ahead * GAP) % (END + 1.2))
      line.setAttribute('transform', slide(u, 0))
    })
    all('gadget').forEach((gadget) => {
      const behind = Number(gadget.dataset.gadget)
      gadget.setAttribute('transform', slide((ahead - behind) * GAP, 0))
      // Each arm lets go of its part three quarters of the way through a stop
      gadget.querySelectorAll('[data-fitted]').forEach((part) => {
        part.style.opacity = t >= Number(part.dataset.fitted) + behind + 0.75 ? 1 : 0
      })
    })
    all('arm').forEach((arm) => {
      const i = Number(arm.dataset.arm)
      const busy = i <= step && step < STOPS
      const down = busy ? during(now, 0.5, 0.72) - during(now, 0.8, 1) : 0
      const up = LIFT * (1 - down)
      arm.querySelector('[data-tool]').setAttribute('transform', `translate(0 ${(-up).toFixed(2)})`)
      arm.querySelector('[data-rod]').setAttribute('d', `M-3.5 ${-ARM}V${-(CASE + LID + (i === 2 ? 18 : 5) + up)}H3.5V${-ARM}Z`)
      // The next part is in its grip by the time it is back up
      const held = arm.querySelector('[data-held]')
      if (held) held.style.opacity = busy && now >= 0.75 ? during(now, 0.86, 1) : 1
    })
    ref.current.querySelector('[data-light]').style.opacity = during(t, 3.5, 3.65)
    ref.current.querySelector('[data-trace]').style.strokeDashoffset = 1 - during(t, 3.55, 3.95)
  }, still ? 1 : undefined)

  return (
    <div ref={ref} className="belt" aria-hidden="true">
      <svg fill="none" viewBox="-113 -159 877 235">
        <clipPath id="belt-through"><path d={THROUGH} /></clipPath>

        {ARMS.map((_, i) => (
          <Box key={i} at={[(i + 1) * GAP - 0.14, -1.85, (i + 1) * GAP + 0.14, -1.55]} from={-44} tall={44 + ARM} />
        ))}

        {[0.2, 5.6, END - 0.6].map((u) => <Box key={u} at={[u - 0.12, WIDE - 0.25, u + 0.12, WIDE - 0.02]} from={-44} tall={34} />)}
        <Box at={[-1.2, -WIDE, END, WIDE]} from={-14} tall={14} />
        <path d={slab(-1.2, -1.08, END, 1.08)} fill="var(--line)" fillOpacity="0.55" strokeOpacity="0.5" />
        {Array.from({ length: Math.floor((END + 1.2) / 0.675) }, (_, i) => (
          <path key={i} data-tread d={`M${spot(0, -1.08)}L${spot(0, 1.08)}`} strokeOpacity="0.28" />
        ))}
        {Array.from({ length: 14 }, (_, i) => {
          const [x, y] = spot(-0.8 + i * 0.95, WIDE, -7)
          return <ellipse key={i} cx={x} cy={y} rx="3.5" ry="4" fill="var(--bg)" strokeOpacity="0.7" />
        })}

        <Box at={[-MOUTH, -WIDE, MOUTH, WIDE]} tall={46} />
        <path d={shape([MOUTH, -1.1, 0], [MOUTH, -1.1, 36], [MOUTH, 1.1, 36], [MOUTH, 1.1, 0])} fill="var(--blueprint)" />
        <path d={[32, 25, 18].map((up) => `M${spot(-0.7, WIDE, up)}L${spot(0.1, WIDE, up)}`).join('')} strokeOpacity="0.5" />
        <ellipse cx={spot(0.75, WIDE)[0]} cy={spot(0.75, WIDE, 28)[1]} rx="5" ry="5.5" fill="var(--terracotta)" />

        <g clipPath="url(#belt-through)">
          {[3, 2, 1, 0].map((behind) => (
            <g key={behind} data-gadget={behind}>
              <Case />
              <g data-fitted="0"><Board /></g>
              <g data-fitted="1">
                <Lid />
                {behind === 0 && (
                  <>
                    <ellipse data-light cx={spot(0.5, 0.69)[0]} cy={spot(0.5, 0.69, CASE + LID)[1]} rx="5" ry="2.5" fill="var(--terracotta)" />
                    <path data-trace pathLength="1" d={TRACE} stroke="var(--terracotta)" strokeWidth="3" strokeDasharray="1 1" />
                  </>
                )}
              </g>
              <g data-fitted="2">
                {SCREWS.map(([u, v]) => <ellipse key={`${u}${v}`} cx={spot(u, v)[0]} cy={spot(u, v, CASE + LID)[1]} rx="4" ry="2" fill="var(--blueprint)" />)}
              </g>
            </g>
          ))}
        </g>

        {ARMS.map((Part, i) => (
          <g key={i} data-arm={i} transform={slide((i + 1) * GAP, 0)}>
            <g data-tool>
              {Part ? (
                <>
                  <g data-held><Part /></g>
                  <Box at={[-0.17, -0.17, 0.17, 0.17]} from={CASE + (i ? LID : 2)} tall={i ? 5 : LID + 3} fill="var(--bg)" />
                </>
              ) : (
                <>
                  {SCREWS.map(([u, v]) => <path key={`${u}${v}`} d={`M${spot(u, v, CASE + LID)}V${spot(u, v, CASE + LID + 16)[1]}`} strokeWidth="3" />)}
                  <Box at={[-0.94, -0.94, -0.78, 0.94]} from={CASE + LID + 12} tall={6} />
                  <Box at={[-0.78, -0.1, 0.78, 0.1]} from={CASE + LID + 12} tall={6} />
                  <Box at={[0.78, -0.94, 0.94, 0.94]} from={CASE + LID + 12} tall={6} />
                </>
              )}
            </g>
            <path data-rod fill="var(--bg)" />
            <Box at={[-0.14, -1.85, 0.14, 0.18]} from={ARM} tall={10} />
          </g>
        ))}
      </svg>
    </div>
  )
}
