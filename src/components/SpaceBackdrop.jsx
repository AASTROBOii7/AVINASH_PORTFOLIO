import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { pace } from '../lib/pace.js'
import { TAU, TINTS, seeded, skyFor } from '../lib/sky.js'

/** Deep space behind the travel page: a painted sky, twinkling stars and a rare shooting star. `calm` holds it still while something flies past. */
export default function SpaceBackdrop({ calm }) {
  const calmRef = useRef(calm)
  useEffect(() => { calmRef.current = calm }, [calm])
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

    const due = pace(28)
    const tick = (now) => {
      if (!calmRef.current && due(now)) {
        draw(now)
        drawShot(now)
      }
      frame = requestAnimationFrame(tick)
    }

    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = skyRef.current.clientWidth
      h = skyRef.current.clientHeight
      canvases.forEach((c) => {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      })
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sky.drawImage(skyFor(w, h), 0, 0, skyRef.current.width, skyRef.current.height)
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
