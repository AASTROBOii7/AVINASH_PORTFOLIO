import { useLayoutEffect, useRef } from 'react'
import { HOME, REGIONS } from '../data/travel.js'
import { drawGlobe, RADIUS } from '../lib/globe.js'
import { clamp, easeAperture } from './intro/fall.js'
import { pace } from '../lib/pace.js'
import RideBoy from './RideBoy.jsx'
import { ShipBack, ShipFront } from './Ship.jsx'

// The ride to the travel page, in seconds. Everything is a function of time,
// so the boy, the ship, its trail and Earth always agree.
const HOVER = 1.4 // the ship is waiting beneath him
const CATCH = 1.75 // he lands in his seat
const SHUT = 2.3 // the canopy has closed over him
const NAVIGATE = 2.35 // the page changes, still hidden behind the ride
const LAUNCH = 2.5
const EARTH = 2.05 // Earth comes into sight
const ENTER = 3.5 // the ship reaches it, and we follow it in
const FADE = 4.5 // Earth now covers the page's globe, so space can fade away
const END = 4.9

const BOY = 0.46 // the width of his sheet, in ships
const NEAR = 1.6 // he starts nearer the camera
const TAU = Math.PI * 2

const mix = (a, b, k) => a + (b - a) * k
const span = (t, from, to) => clamp((t - from) / (to - from))
const easeOut = (k) => 1 - (1 - k) ** 3
const smooth = (k) => k * k * (3 - 2 * k)

const shipSize = (w, h) => Math.min(w * 0.78, h * 0.75, 620)

const earthAt = (w, h) => ({ x: w * 0.76, y: h * (w < h ? 0.34 : 0.4) })

function shipAt(t, w, h) {
  const arrive = easeOut(span(t, 0.3, HOVER))
  const hold = { x: w * 0.42, y: h * 0.58 }
  const since = Math.max(0, t - CATCH)
  const bob = Math.sin(since * 9) * Math.exp(-since * 4) // his weight landing
  const windUp = Math.sin(Math.PI * span(t, LAUNCH - 0.3, LAUNCH + 0.2))
  const go = span(t, LAUNCH, ENTER) ** 2.2
  const end = earthAt(w, h)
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
  const ship = shipAt(Math.max(t, CATCH), w, h)
  const since = Math.max(0, t - CATCH)
  const sink = 9 * Math.sin(since * 13) * Math.exp(-since * 7) // into the cushion, and up again
  const seat = onShip(ship, shipSize(w, h), 238, 160 + sink)
  const k = span(t, 0.15, CATCH)
  return {
    x: mix(w * 0.5, seat.x, easeOut(k)),
    y: mix(-h * 0.2, seat.y, k ** 1.1),
    rotate: mix(-24, ship.rotate, smooth(span(t, 0.5, 1.45))),
    scale: mix(NEAR, 1, smooth(k)) / NEAR,
    opacity: t < SHUT ? 1 : 0,
  }
}

// Falling, about to land, and sitting at the controls. See poseBoy for what the numbers mean.
const FALL = { torso: 6, head: -6, nearShoulder: 150, nearElbow: 34, farShoulder: 196, farElbow: 26, nearHip: 44, nearKnee: 62, farHip: -6, farKnee: 48, hair: 1.5 }
const READY = { torso: 9, head: 20, nearShoulder: 104, nearElbow: 22, farShoulder: 128, farElbow: 18, nearHip: 58, nearKnee: 64, farHip: 44, farKnee: 56, hair: 1.35 }
const SIT = { torso: -3, head: 0, nearShoulder: 44, nearElbow: 52, farShoulder: 54, farElbow: 50, nearHip: 84, nearKnee: 92, farHip: 78, farKnee: 92, hair: 0.8 }

function poseAt(t) {
  const ready = smooth(span(t, 0.95, 1.4))
  const sit = smooth(span(t, CATCH - 0.16, CATCH + 0.2))
  const flail = 1 - ready
  const jolt = Math.max(0, t - CATCH)
  const nod = 16 * Math.sin(jolt * 12) * Math.exp(-jolt * 6)
  const swing = { nearShoulder: 24 * Math.sin(t * 11), farShoulder: 24 * Math.sin(t * 11 + 2.4), nearElbow: 14 * Math.sin(t * 11 - 1), farElbow: 14 * Math.sin(t * 11 + 1.4), nearHip: 20 * Math.sin(t * 8), farHip: -20 * Math.sin(t * 8), nearKnee: 16 * Math.sin(t * 8 + 1), farKnee: -16 * Math.sin(t * 8 + 1), hair: 0.15 * Math.sin(t * 24) }
  return Object.fromEntries(Object.keys(FALL).map((name) => [
    name,
    mix(mix(FALL[name], READY[name], ready), SIT[name], sit) + (swing[name] ?? 0) * flail + (name === 'torso' ? nod * 0.6 : name === 'head' ? nod : 0),
  ]))
}

/** Bends him. Degrees: limbs swing forward from hanging down, elbows and knees fold, torso and head lean forward. */
function poseBoy(joints, pose) {
  for (const { el, name } of joints) {
    const a = pose[name]
    if (name === 'hair') el.setAttribute('transform', `scale(1 ${a})`)
    else el.setAttribute('transform', `rotate(${/torso|head|Knee/.test(name) ? a : -a})`)
  }
}
const jointsOf = (el) => [...el.querySelectorAll('[data-joint]')].map((joint) => ({ el: joint, name: joint.dataset.joint }))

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

/** Earth, far off at first. Once the ship is there it swells onto the page's own globe. */
function drawEarth(ctx, { w, h, t }) {
  const shown = span(t, EARTH, EARTH + 0.4)
  if (!shown) return
  const box = document.querySelector('.globe')?.getBoundingClientRect()
  const start = earthAt(w, h)
  const to = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width * RADIUS, size: box.width } : { ...start, r: h * 0.3, size: h }
  const k = easeAperture(span(t, ENTER - 0.1, FADE))
  const far = Math.min(w, h) * mix(0.03, 0.11, easeOut(span(t, EARTH, ENTER)))
  ctx.globalAlpha = shown
  drawGlobe(ctx, {
    x: mix(start.x, to.x, k),
    y: mix(start.y, to.y, k),
    r: far * (to.r / far) ** k,
    lat: HOME.lat,
    lon: HOME.lon - 90 * (1 - easeOut(span(t, EARTH, FADE))),
    regions: REGIONS,
    names: 0, // the page's globe brings in its own
    size: to.size,
  })
  ctx.globalAlpha = 1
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
      const speed = clamp(Math.hypot(at.x - previous.x, at.y - previous.y) / (size * 0.012 * ship.scale)) // none while it hovers
      ctx.strokeStyle = `rgba(${mix(150, 124, i / steps)},${mix(236, 131, i / steps)},252,${fade * speed * 0.55 * (1 - i / steps) ** 1.5})`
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

/** `onNavigate` must show the travel page beneath; `onDone` unmounts the ride. */
export default function SpaceRide({ onNavigate, onDone }) {
  const canvasRef = useRef(null)
  const backRef = useRef(null)
  const boyRef = useRef(null)
  const frontRef = useRef(null)
  const canopyRef = useRef(null)
  const flameRef = useRef(null)
  const skipRef = useRef(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const skipButton = skipRef.current
    const ctx = canvas.getContext('2d')
    const stars = makeStars(window.innerWidth < 700 ? 90 : 170)
    const drift = { x: 0, y: 0, vx: 0, vy: 0 }
    const joints = jointsOf(boyRef.current)
    let t = 0
    let last = null
    let navigated = false
    let frame = 0
    let w, h

    const place = (el, at, width, height) => {
      el.style.transform = `translate3d(${at.x - width / 2}px, ${at.y - height / 2}px, 0) rotate(${at.rotate}deg) scale(${at.scale})`
      el.style.opacity = at.opacity
    }

    const draw = (sky = true) => {
      const size = shipSize(w, h)
      const ship = shipAt(t, w, h)
      if (sky) {
        drawSky(ctx, { w, h, t, stars, drift })
        drawEarth(ctx, { w, h, t })
        drawTrail(ctx, { w, h, t })
      }
      place(backRef.current, ship, size, (size * 260) / 480)
      place(frontRef.current, ship, size, (size * 260) / 480)
      place(boyRef.current, boyAt(t, w, h), size * BOY * NEAR, size * BOY * NEAR)
      if (t < SHUT) poseBoy(joints, poseAt(t))
      canopyRef.current.style.transform = `rotate(${-80 * (1 - easeAperture(span(t, CATCH + 0.12, SHUT)))}deg)`
      const thrust = 0.45 + 0.75 * span(t, LAUNCH - 0.1, LAUNCH + 0.25) + Math.sin(t * 70) * 0.06
      flameRef.current.style.transform = `scale(${thrust}, ${0.7 + thrust * 0.3})`
      canvas.style.opacity = 1 - span(t, FADE, END)
      skipButton.style.opacity = span(t, 0.3, 0.6) * (1 - span(t, ENTER, ENTER + 0.2))
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
      boyRef.current.style.width = boyRef.current.style.height = `${size * BOY * NEAR}px`
      draw()
    }

    const due = pace()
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
        document.documentElement.classList.remove('ride-over')
        onNavigate()
      }
      if (!navigated && t > 0.35) document.documentElement.classList.add('ride-over')
      draw(due(now))
      if (t >= END) onDone()
      else frame = requestAnimationFrame(tick)
    }

    // Skipping goes straight to the approach.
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
      document.documentElement.classList.remove('intro-playing', 'ride-over')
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
      <div ref={boyRef} className="boy-layer"><RideBoy /></div>
      <div ref={frontRef} className="boy-layer"><ShipFront canopyRef={canopyRef} /></div>
      <button ref={skipRef} type="button" className="intro-skip">Skip</button>
    </div>
  )
}
