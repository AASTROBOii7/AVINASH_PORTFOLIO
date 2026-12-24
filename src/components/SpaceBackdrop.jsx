import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const TINTS = ['255,255,255', '255,255,255', '205,222,255', '170,205,255', '255,226,196', '190,180,255']

/** The same "random" numbers every time, so a resize never reshuffles the sky. */
function seeded(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The still part of the sky: nebula clouds along a Milky Way band, and faint stars. */
function paintSky(ctx, w, h) {
  const random = seeded(7)
  const bell = () => (random() + random() + random()) / 1.5 - 1 // -1 to 1, mostly near 0
  const long = Math.hypot(w, h)
  const angle = -Math.atan2(h, w) * 0.8
  // A point along the band (-0.5 to 0.5) and across it
  const onBand = (along, across) => [
    w * 0.5 + Math.cos(angle) * along * long - Math.sin(angle) * across,
    h * 0.5 + Math.sin(angle) * along * long + Math.cos(angle) * across,
  ]
  const cloud = (x, y, r, color, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(${color},${alpha})`)
    g.addColorStop(0.5, `rgba(${color},${alpha * 0.35})`)
    g.addColorStop(1, `rgba(${color},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  ctx.fillStyle = '#04040a'
  ctx.fillRect(0, 0, w, h)
  const width = Math.min(w, h) * 0.3
  ctx.globalCompositeOperation = 'lighter'
  cloud(w * 0.12, h * 0.85, long * 0.34, '96,60,190', 0.16)
  cloud(w * 0.9, h * 0.12, long * 0.32, '30,120,170', 0.15)
  cloud(w * 0.42, h * 0.1, long * 0.24, '150,50,130', 0.07)
  const hues = ['80,90,210', '110,70,200', '40,130,180', '160,70,150']
  for (let i = 0; i < 90; i++) {
    const [x, y] = onBand(random() * 1.1 - 0.55, bell() * width)
    cloud(x, y, width * (0.2 + random() * 0.55), hues[Math.floor(random() * hues.length)], 0.025 + random() * 0.035)
  }
  // Dust lanes break the band up
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 46; i++) {
    const [x, y] = onBand(random() * 1.1 - 0.55, bell() * width * 0.45)
    cloud(x, y, width * (0.08 + random() * 0.24), '4,4,10', 0.2 + random() * 0.2)
  }

  const area = (w * h) / 1e6
  const star = (x, y, r, alpha) => {
    ctx.fillStyle = `rgba(${TINTS[Math.floor(random() * TINTS.length)]},${alpha})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
  }
  for (let i = 0; i < 420 * area; i++) star(random() * w, random() * h, 0.3 + random() * 0.5, 0.15 + random() * 0.5)
  for (let i = 0; i < 1100 * area; i++) star(...onBand(random() * 1.1 - 0.55, bell() * width), 0.25 + random() * 0.4, 0.1 + random() * 0.4)
}

/** Deep space behind the travel page: a painted sky, twinkling stars and a rare shooting star. */
export default function SpaceBackdrop() {
  const skyRef = useRef(null)
  const starsRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvases = [skyRef.current, starsRef.current]
    const [sky, ctx] = canvases.map((c) => c.getContext('2d'))
    let w = 0
    let h = 0
    let frame = 0
    let stars = []
    let shot = null
    let nextShot = 3500

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h)
      const drift = window.scrollY * 0.06
      for (const s of stars) {
        const y = (((s.y * h - drift * s.near) % h) + h) % h
        const x = s.x * w
        const glow = reduced ? 0.8 : 0.62 + 0.38 * Math.sin(now * s.speed + s.phase)
        ctx.fillStyle = `rgba(${s.tint},${glow * 0.16})`
        ctx.beginPath()
        ctx.arc(x, y, s.r * 3.4, 0, TAU)
        ctx.fill()
        ctx.fillStyle = `rgba(${s.tint},${glow})`
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, TAU)
        ctx.fill()
        if (s.r > 1.35) {
          // The brightest few get a fine cross of light
          const arm = s.r * 7 * glow
          ctx.fillStyle = `rgba(${s.tint},${glow * 0.35})`
          ctx.fillRect(x - arm, y - 0.35, arm * 2, 0.7)
          ctx.fillRect(x - 0.35, y - arm, 0.7, arm * 2)
        }
      }
    }

    const drawShot = (now) => {
      if (!shot && now > nextShot) shot = { start: now, x: w * (0.1 + Math.random() * 0.6), y: h * (0.05 + Math.random() * 0.3) }
      if (!shot) return
      const k = (now - shot.start) / 900
      if (k >= 1) {
        shot = null
        nextShot = now + 6000 + Math.random() * 7000
        return
      }
      const reach = Math.min(w, 900) * 0.45
      const [x, y] = [shot.x + reach * k, shot.y + reach * 0.42 * k]
      const tail = 0.28 * Math.sin(Math.PI * k)
      const [tx, ty] = [x - reach * tail, y - reach * 0.42 * tail]
      const line = ctx.createLinearGradient(x, y, tx, ty)
      line.addColorStop(0, `rgba(235,250,255,${Math.sin(Math.PI * k) * 0.9})`)
      line.addColorStop(1, 'rgba(120,190,255,0)')
      ctx.strokeStyle = line
      ctx.lineWidth = 1.6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(tx, ty)
      ctx.stroke()
    }

    const tick = (now) => {
      draw(now)
      drawShot(now)
      frame = requestAnimationFrame(tick)
    }

    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = skyRef.current.clientWidth
      h = skyRef.current.clientHeight
      canvases.forEach((c) => {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      })
      sky.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintSky(sky, w, h)
      const random = seeded(21)
      stars = Array.from({ length: Math.round(Math.min(130, Math.max(45, (w * h) / 9000))) }, () => ({
        x: random(),
        y: random(),
        r: 0.55 + random() ** 4 * 1.3,
        near: 0.4 + random(),
        speed: 0.0006 + random() * 0.0018,
        phase: random() * TAU,
        tint: TINTS[Math.floor(random() * TINTS.length)],
      }))
      draw(performance.now())
    })
    sizes.observe(skyRef.current)
    const still = () => draw(0)
    if (reduced) window.addEventListener('scroll', still, { passive: true })
    else {
      nextShot += performance.now()
      frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      window.removeEventListener('scroll', still)
    }
  }, [reduced])

  return (
    <div className="space" aria-hidden="true">
      <canvas ref={skyRef} />
      <canvas ref={starsRef} />
    </div>
  )
}
