import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { streamline, wingOutline } from '../lib/airflow.js'

const REST = 6 // degrees
const LIMIT = 13
const STIFFNESS = 36 // of the spring that turns the wing; it is critically damped, so it never overshoots
const rad = (deg) => (deg * Math.PI) / 180

/** Air moving over a wing. The pointer's height sets the angle of attack. */
export default function FlowField({ active }) {
  const canvasRef = useRef(null)
  const readoutRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w, h, unit, ox, oy
    let angle = REST
    let target = REST
    let turning = 0 // degrees a second
    let shown = null
    let lines = []
    let wing = []
    let chord = []
    const phases = [] // how far along its line each set of pulses is, 0 to 1
    let last = null
    let frame = 0
    let visible = true

    const solve = () => {
      const gap = 0.36
      const x0 = -ox / unit - 1.5
      const x1 = (w - ox) / unit + 0.6
      const top = Math.ceil(oy / unit / gap)
      const bottom = Math.ceil((h - oy) / unit / gap)
      lines = []
      for (let i = -bottom; i <= top; i++) lines.push(streamline(x0, (i + 0.37) * gap, x1, rad(angle)))
      wing = wingOutline(rad(angle))
      // The chord, trailing edge to leading edge, drawn a little past both
      const tail = wing[0]
      const nose = wing.reduce((a, b) => (Math.hypot(b[0] - tail[0], b[1] - tail[1]) > Math.hypot(a[0] - tail[0], a[1] - tail[1]) ? b : a))
      const past = (from, to, k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]
      chord = [past(nose, tail, -0.07), past(nose, tail, 1.07)]
      // Holds its figure until the angle is clearly past the next one, so it never flickers between two
      if (shown === null || Math.abs(angle - shown) > 0.07) {
        shown = Math.round(angle * 10) / 10 || 0
        readoutRef.current.textContent = `${shown.toFixed(1)}°`
      }
    }

    const px = ([x, y]) => [ox + x * unit, oy - y * unit]
    const trace = (points) => {
      ctx.beginPath()
      points.forEach((p, i) => (i ? ctx.lineTo(...px(p)) : ctx.moveTo(...px(p))))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(30,58,95,0.2)'
      for (const line of lines) {
        trace(line.points)
        ctx.stroke()
      }

      // Pulses ride each line at the local air speed, so the ones passing over
      // the wing visibly pull ahead of the ones passing under it.
      ctx.lineWidth = 1.6
      lines.forEach(({ points, times, speeds }, n) => {
        const total = times[times.length - 1]
        for (let k = 0; k < 3; k++) {
          const at = total * (((phases[n] ?? 0) + (k + ((n * 0.618) % 1)) / 3) % 1)
          let i = 1
          while (times[i] < at) i++
          const from = Math.max(0, i - 7)
          const heat = Math.min(1, Math.max(0, (speeds[i] - 0.8) / 0.9))
          ctx.strokeStyle = `rgba(30,58,95,${0.28 + 0.62 * heat})`
          trace(points.slice(from, i + 1))
          ctx.stroke()
        }
      })

      trace(wing)
      ctx.fillStyle = '#e6e0d3'
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#1c1b19'
      ctx.stroke()
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(30,58,95,0.45)'
      ctx.setLineDash([10, 4, 2, 4])
      trace(chord)
      ctx.stroke()
      ctx.setLineDash([])
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const wide = w >= 900
      unit = wide ? Math.min(w * 0.098, h * 0.2) : Math.min(w * 0.19, 120)
      ox = w * (wide ? 0.72 : 0.52)
      oy = h * (wide ? 0.4 : h < 720 ? 0.18 : 0.29)
      solve()
      draw()
    }

    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      turning += ((target - angle) * STIFFNESS - turning * 2 * Math.sqrt(STIFFNESS)) * dt
      if (Math.abs(turning) > 0.02 || Math.abs(target - angle) > 0.02) {
        angle += turning * dt
        solve()
      }
      // Kept as a share of each line: tilting the wing changes how long a line takes, and must not make its pulses jump
      lines.forEach(({ times }, n) => { phases[n] = ((phases[n] ?? 0) + (dt * 0.9) / times[times.length - 1]) % 1 })
      draw()
      frame = requestAnimationFrame(tick)
    }

    const run = () => {
      cancelAnimationFrame(frame)
      last = null
      if (active && visible && !reduced) frame = requestAnimationFrame(tick)
    }

    const onPointer = (e) => {
      if (e.pointerType !== 'mouse') return
      target = LIMIT - (e.clientY / window.innerHeight) * (LIMIT + 5)
      if (reduced && active && visible) {
        angle = target
        solve()
        draw()
      }
    }

    const sizes = new ResizeObserver(resize)
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    resize()
    sizes.observe(canvas)
    views.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [active, reduced])

  return (
    <>
      <canvas ref={canvasRef} className="flow" aria-hidden="true" />
      <p className="flow-note" aria-hidden="true">
        Angle of attack <span ref={readoutRef} className="num" />
        <br />
        Move your pointer up or down to tilt the wing
      </p>
    </>
  )
}
