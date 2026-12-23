import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { streamline, wingOutline } from '../lib/airflow.js'

const REST = 6 // degrees
const LIMIT = 13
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
    let lines = []
    let wing = []
    let clock = 0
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
      readoutRef.current.textContent = `${angle.toFixed(1)}°`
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
      ctx.strokeStyle = 'rgba(134,141,214,0.24)'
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
          const at = (clock + total * ((k + ((n * 0.618) % 1)) / 3)) % total
          let i = 1
          while (times[i] < at) i++
          const from = Math.max(0, i - 7)
          const heat = Math.min(1, Math.max(0, (speeds[i] - 0.8) / 0.9))
          ctx.strokeStyle = `rgba(${Math.round(124 - 33 * heat)},${Math.round(131 + 93 * heat)},250,${0.4 + 0.5 * heat})`
          trace(points.slice(from, i + 1))
          ctx.stroke()
        }
      })

      trace(wing)
      const body = ctx.createLinearGradient(0, oy - unit * 0.5, 0, oy + unit * 0.5)
      body.addColorStop(0, '#2b2d42')
      body.addColorStop(1, '#0d0d12')
      ctx.fillStyle = body
      ctx.fill()
      ctx.lineWidth = 1.25
      ctx.strokeStyle = 'rgba(244,244,246,0.75)'
      ctx.stroke()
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
      clock += dt * 0.9
      const next = angle + (target - angle) * (1 - Math.exp(-dt * 5))
      if (Math.abs(next - angle) > 0.002) {
        angle = next
        solve()
      }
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
