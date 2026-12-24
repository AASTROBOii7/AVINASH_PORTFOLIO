import { useLayoutEffect, useRef } from 'react'
import { clamp, easeAperture } from './intro/fall.js'
import FallingBoy from './intro/FallingBoy.jsx'

// The ride to the travel page, in seconds. Everything is a function of time,
// so the boy, the ship, its trail and the portal always agree.
const CATCH = 1.2 // he drops into the cockpit
const NAVIGATE = 1.55 // the page changes, still hidden behind the ride
const LAUNCH = 1.85
const PORTAL = 2.0
const ENTER = 2.8 // the ship reaches the portal, which then opens up
const END = 3.7

const BIG = 1.5 // he starts nearer the camera, then settles to cockpit size
const SEATED = 70 // degrees that turn his falling pose into sitting upright
const TAU = Math.PI * 2

const mix = (a, b, k) => a + (b - a) * k
const span = (t, from, to) => clamp((t - from) / (to - from))
const easeOut = (k) => 1 - (1 - k) ** 3

const shipSize = (w, h) => Math.min(w * 0.78, h * 0.75, 620)
const portalAt = (w, h) => ({ x: w * 0.76, y: h * (w < h ? 0.34 : 0.4) })

function shipAt(t, w, h) {
  const arrive = easeOut(span(t, 0.3, CATCH))
  const hold = { x: w * 0.42, y: h * 0.58 }
  const since = Math.max(0, t - CATCH)
  const bob = Math.sin(since * 9) * Math.exp(-since * 4) // his weight landing
  const windUp = Math.sin(Math.PI * span(t, LAUNCH - 0.3, LAUNCH + 0.2))
  const go = span(t, LAUNCH, ENTER) ** 2.2
  const end = portalAt(w, h)
  const bend = { x: w * 0.6, y: hold.y } // level at first, then a gentle climb
  const curve = (k) => (1 - go) ** 2 * hold[k] + 2 * go * (1 - go) * bend[k] + go * go * end[k]
  const slope = (k) => (1 - go) * (bend[k] - hold[k]) + go * (end[k] - bend[k])
  const heading = (Math.atan2(slope('y'), slope('x')) * 180) / Math.PI
  return {
    x: curve('x') - (1 - arrive) * (hold.x + shipSize(w, h) * 0.7) - windUp * w * 0.04,
    y: curve('y') + (1 - arrive) * h * 0.06 + bob * h * 0.05,
    rotate: Math.max(-32, heading) - 4 * (1 - arrive),
    scale: mix(1, 0.05, go),
    opacity: 1 - span(t, ENTER - 0.06, ENTER),
  }
}

/** Where a point of the 480 x 260 ship drawing is on screen. */
function onShip(ship, size, px, py) {
  const a = (ship.rotate * Math.PI) / 180
  const dx = ((px - 240) / 480) * size * ship.scale
  const dy = ((py - 130) / 480) * size * ship.scale
  return { x: ship.x + dx * Math.cos(a) - dy * Math.sin(a), y: ship.y + dx * Math.sin(a) + dy * Math.cos(a) }
}

function boyAt(t, w, h) {
  const size = shipSize(w, h)
  const ship = shipAt(Math.max(t, CATCH), w, h)
  const seat = onShip(ship, size, 225, 105)
  const k = span(t, 0, CATCH)
  return {
    x: mix(w * 0.47, seat.x, k ** 2),
    y: mix(-h * 0.35, seat.y, k ** 1.1),
    rotate: mix(-25, SEATED + ship.rotate, k ** 3),
    scale: mix(1, ship.scale / BIG, k ** 2),
    opacity: ship.opacity,
  }
}

const makeStars = (count) => Array.from({ length: count }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  depth: 0.25 + Math.random() * 0.75,
  color: ['244,244,246', '244,244,246', '124,131,255', '91,224,245'][i % 4],
}))

function drawSky(ctx, { w, h, t, stars, drift }) {
  const shown = span(t, 0, 0.3)
  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = `rgba(5,5,7,${shown})`
  ctx.fillRect(0, 0, w, h)

  // Stars streak upward while he falls, then backward as the ship pulls away
  ctx.lineCap = 'round'
  for (const s of stars) {
    const x = (((s.x + drift.x * s.depth) % 1) + 1) % 1 * (w + 200) - 100
    const y = (((s.y + drift.y * s.depth) % 1) + 1) % 1 * (h + 200) - 100
    ctx.strokeStyle = `rgba(${s.color},${shown * s.depth * 0.7})`
    ctx.lineWidth = 0.6 + s.depth * 1.2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - drift.vx * s.depth * w * 0.05 + 0.01, y - drift.vy * s.depth * h * 0.05)
    ctx.stroke()
  }
}

/** Erases a soft circle, so the travel page behind shows through. */
function drawPortal(ctx, { w, h, t }) {
  if (t <= PORTAL) return
  const { x, y } = portalAt(w, h)
  const opened = span(t, ENTER, END)
  const small = easeOut(span(t, PORTAL, ENTER - 0.2)) * Math.min(w, h) * 0.13
  const full = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 90
  const r = Math.max(0.1, mix(small, full, easeAperture(opened)))
  const soft = Math.min(80, r * 0.35)

  ctx.globalCompositeOperation = 'destination-out'
  const hole = ctx.createRadialGradient(x, y, r - soft, x, y, r)
  hole.addColorStop(0, 'rgba(0,0,0,1)')
  hole.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = hole
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()

  ctx.globalCompositeOperation = 'source-over'
  const rim = (1 - opened) * span(t, PORTAL, PORTAL + 0.2)
  const width = 40 + r * 0.4
  const halo = ctx.createRadialGradient(x, y, r - soft, x, y, r + width)
  halo.addColorStop(0, 'rgba(91,224,245,0)')
  halo.addColorStop(soft / (soft + width), `rgba(91,224,245,${rim * 0.55})`)
  halo.addColorStop(1, 'rgba(124,131,255,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = `rgba(222,250,255,${rim})`
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.stroke()
}

function drawTrail(ctx, { w, h, t }) {
  const size = shipSize(w, h)
  const fade = 1 - span(t, ENTER, ENTER + 0.25)
  if (fade <= 0) return
  const steps = 26
  let previous = null
  ctx.lineCap = 'butt'
  for (let i = 0; i <= steps; i++) {
    const ship = shipAt(Math.min(t, ENTER) - i * 0.018, w, h)
    const at = onShip(ship, size, 34, 153)
    if (previous) {
      ctx.strokeStyle = `rgba(${mix(150, 124, i / steps)},${mix(236, 131, i / steps)},252,${fade * 0.55 * (1 - i / steps) ** 1.5})`
      ctx.lineWidth = Math.max(1, size * 0.05 * ship.scale * (1 - (i / steps) * 0.6))
      ctx.beginPath()
      ctx.moveTo(previous.x, previous.y)
      ctx.lineTo(at.x, at.y)
      ctx.stroke()
    }
    previous = at
  }

  // A ring of light as he lands
  const ring = span(t, CATCH, CATCH + 0.55)
  if (ring > 0 && ring < 1) {
    const seat = onShip(shipAt(t, w, h), size, 235, 118)
    ctx.strokeStyle = `rgba(190,245,255,${(1 - ring) * 0.8})`
    ctx.lineWidth = 2.5 * (1 - ring) + 0.5
    ctx.beginPath()
    ctx.ellipse(seat.x, seat.y, size * (0.12 + 0.45 * easeOut(ring)), size * (0.03 + 0.13 * easeOut(ring)), 0, 0, TAU)
    ctx.stroke()
  }
}

function ShipBack({ flameRef }) {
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

function ShipFront() {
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

/** `onNavigate` must show the travel page beneath; `onDone` unmounts the ride. */
export default function SpaceRide({ onNavigate, onDone }) {
  const canvasRef = useRef(null)
  const backRef = useRef(null)
  const boyRef = useRef(null)
  const frontRef = useRef(null)
  const flameRef = useRef(null)
  const skipRef = useRef(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const skipButton = skipRef.current
    const ctx = canvas.getContext('2d')
    const stars = makeStars(window.innerWidth < 700 ? 90 : 170)
    const drift = { x: 0, y: 0, vx: 0, vy: 0 }
    let t = 0
    let last = null
    let navigated = false
    let frame = 0
    let w, h

    const place = (el, at, width, height) => {
      el.style.transform = `translate3d(${at.x - width / 2}px, ${at.y - height / 2}px, 0) rotate(${at.rotate}deg) scale(${at.scale})`
      el.style.opacity = at.opacity
    }

    const draw = () => {
      const size = shipSize(w, h)
      const ship = shipAt(t, w, h)
      drawSky(ctx, { w, h, t, stars, drift })
      drawPortal(ctx, { w, h, t })
      drawTrail(ctx, { w, h, t })
      place(backRef.current, ship, size, (size * 260) / 480)
      place(frontRef.current, ship, size, (size * 260) / 480)
      place(boyRef.current, boyAt(t, w, h), size * 0.5 * BIG, size * 0.5 * BIG)
      boyRef.current.style.setProperty('--seat', span(t, CATCH - 0.4, CATCH + 0.1))
      const thrust = 0.45 + 0.75 * span(t, LAUNCH - 0.1, LAUNCH + 0.25) + Math.sin(t * 70) * 0.06
      flameRef.current.style.transform = `scale(${thrust}, ${0.7 + thrust * 0.3})`
      skipButton.style.opacity = span(t, 0.3, 0.6) * (1 - span(t, ENTER, ENTER + 0.2))
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const size = shipSize(w, h)
      for (const ref of [backRef, frontRef]) {
        ref.current.style.width = `${size}px`
        ref.current.style.height = `${(size * 260) / 480}px`
      }
      boyRef.current.style.width = boyRef.current.style.height = `${size * 0.5 * BIG}px`
      draw()
    }

    const tick = (now) => {
      // Capped, so a stalled or hidden tab resumes instead of jumping ahead.
      const dt = last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      t += dt
      const launch = span(t, LAUNCH, LAUNCH + 0.4)
      drift.vy = -1.5 * (1 - span(t, CATCH - 0.2, CATCH + 0.3))
      drift.vx = -2 * launch
      drift.x += drift.vx * dt
      drift.y += drift.vy * dt
      if (!navigated && t >= NAVIGATE) {
        navigated = true
        onNavigate()
      }
      draw()
      if (t >= END) onDone()
      else frame = requestAnimationFrame(tick)
    }

    // Skipping goes straight to the portal opening.
    const skip = () => { t = Math.max(t, ENTER - 0.05) }
    const onKey = (e) => e.key === 'Escape' && skip()

    resize()
    frame = requestAnimationFrame(tick)
    document.documentElement.classList.add('intro-playing') // locks scrolling
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKey)
    skipButton.addEventListener('click', skip)
    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('intro-playing')
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
      skipButton.removeEventListener('click', skip)
    }
  }, [onNavigate, onDone])

  // He sits between the two halves of the ship.
  return (
    <div className="intro">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={backRef} className="boy-layer"><ShipBack flameRef={flameRef} /></div>
      <div ref={boyRef} className="boy-layer ride-boy"><FallingBoy /></div>
      <div ref={frontRef} className="boy-layer"><ShipFront /></div>
      <button ref={skipRef} type="button" className="intro-skip">Skip</button>
    </div>
  )
}
