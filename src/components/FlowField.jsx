import { useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { streamline, wingOutline } from '../lib/airflow.js'
import Guard from './Guard.jsx'

const Gulfstream3D = lazy(() => import('./Gulfstream3D.jsx'))

const REST = 14.3 // degrees, as in Gulfstream3D
const LIMIT = 13
const STALL = 18 // past this the air would break away, so the lines bend no further
const STIFFNESS = 36 // of the spring that turns the wing; it is critically damped, so it never overshoots
const INK = [25, 24, 21]
const OVER = [26, 51, 82] // the fast, low-pressure side
const UNDER = [174, 67, 32] // the slow, high-pressure side
const HATCH = 7 // px between the lines that shade the wing
const rad = (deg) => (deg * Math.PI) / 180

/** Air moving over a jet, which sets the angle of attack. Where there is no 3D, over a wing that follows the pointer's height. */
export default function FlowField({ active }) {
  const canvasRef = useRef(null)
  const readoutRef = useRef(null)
  const jetRef = useRef(null)
  const roomRef = useRef(null) // the space kept for the jet on a narrow screen; not there on a wide one
  const turnRef = useRef(null) // takes each new angle from the jet
  const [flat, setFlat] = useState(false) // no 3D here: draw the wing in its place
  const [onScreen, setOnScreen] = useState(true)
  const [stacked, setStacked] = useState(false) // the jet above the copy, not beside it
  const reduced = useReducedMotion()

  const onTurn = useCallback((degrees, across) => turnRef.current?.(degrees, across), [])
  const onFail = useCallback(() => setFlat(true), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w, h, unit, ox, oy
    let angle = REST
    let slope = REST // of what the air passes, as it shows on the screen
    let target = REST
    let turning = 0 // degrees a second
    let flown = false // by the jet, not by the spring here
    let shown = null
    let lines = []
    let wing = []
    const phases = [] // how far along its line each set of pulses is, 0 to 1
    let last = null
    let frame = 0
    let visible = true

    const solve = () => {
      const bend = rad(Math.max(-STALL, Math.min(STALL, flown ? slope : angle)))
      const gap = 0.36
      const x0 = (ox - w) / unit - 1.5
      const x1 = ox / unit + 0.6
      const top = Math.ceil(oy / unit / gap)
      const bottom = Math.ceil((h - oy) / unit / gap)
      lines = []
      for (let i = -bottom; i <= top; i++) lines.push(streamline(x0, (i + 0.37) * gap, x1, bend))
      wing = wingOutline(bend)
      // The closer a line passes over or under the middle of the wing, the more colour and weight it takes
      const middle = wing.filter(([x]) => Math.abs(x) < 0.12).map(([, y]) => y)
      const [upper, lower] = [Math.max(...middle), Math.min(...middle)]
      for (const line of lines) {
        const y = (line.points.find(([x]) => x >= 0) ?? line.points[0])[1]
        const over = y > (upper + lower) / 2
        const gapToWing = over ? y - upper : lower - y
        line.near = Math.min(1, Math.max(0, 1 - (gapToWing - 0.12) / 0.5))
        line.over = over
        line.rgb = INK.map((c, i) => Math.round(c + ((over ? OVER : UNDER)[i] - c) * Math.min(1, line.near * 2))).join()
      }
      // Holds its figure until the angle is clearly past the next one, so it never flickers between two
      if (shown === null || Math.abs(angle - shown) > 0.07) {
        shown = Math.round(angle * 10) / 10 || 0
        readoutRef.current.textContent = `${shown.toFixed(1)}°`
      }
    }

    // The flow is solved from left to right, and drawn from right to left, to meet the nose
    const px = ([x, y]) => [ox - x * unit, oy - y * unit]
    const trace = (points) => {
      ctx.beginPath()
      points.forEach((p, i) => (i ? ctx.lineTo(...px(p)) : ctx.moveTo(...px(p))))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = ctx.lineJoin = 'round'
      for (const line of lines) {
        ctx.lineWidth = 1 + 0.8 * line.near
        ctx.strokeStyle = `rgba(${line.rgb},${0.13 + (line.over ? 0.45 : 0.31) * line.near})`
        trace(line.points)
        ctx.stroke()
      }

      // Pulses ride each line at the local air speed, so the ones passing over
      // the wing visibly pull ahead of the ones passing under it.
      lines.forEach(({ points, times, speeds, near, rgb }, n) => {
        ctx.lineWidth = 1.2 + 0.6 * near
        const total = times[times.length - 1]
        for (let k = 0; k < 3; k++) {
          const at = total * (((phases[n] ?? 0) + (k + ((n * 0.618) % 1)) / 3) % 1)
          let i = 1
          while (times[i] < at) i++
          const from = Math.max(0, i - 7)
          const heat = Math.min(1, Math.max(0, (speeds[i] - 0.8) / 0.9))
          ctx.strokeStyle = `rgba(${rgb},${0.16 + 0.24 * heat + 0.5 * near})`
          trace(points.slice(from, i + 1))
          ctx.stroke()
        }
      })

      if (!flat) return
      // The wing, printed like a poster: a second colour out of register, then solid ink
      ctx.save()
      ctx.translate(6, 8)
      trace(wing)
      ctx.fillStyle = 'rgba(174,67,32,0.24)'
      ctx.fill()
      ctx.restore()
      trace(wing)
      ctx.fillStyle = '#1a3352'
      ctx.fill()

      // Cross-hatching that tilts with it
      ctx.save()
      ctx.clip()
      ctx.translate(ox, oy)
      ctx.rotate(-rad(angle))
      ctx.lineWidth = 1
      const [long, tall] = [unit * 2.2, unit * 0.6]
      for (const [lean, alpha] of [[1, 0.2], [-1, 0.09]]) {
        ctx.beginPath()
        for (let x = -long - tall; x < long + tall; x += HATCH) {
          ctx.moveTo(x - tall * lean, tall)
          ctx.lineTo(x + tall * lean, -tall)
        }
        ctx.strokeStyle = `rgba(232,226,213,${alpha})`
        ctx.stroke()
      }
      ctx.restore()

      trace(wing)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#191815'
      ctx.stroke()
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = roomRef.current
      const wide = offsetHeight === 0
      setStacked(!wide)
      unit = wide ? Math.min(w * 0.098, h * 0.2) : Math.min(offsetWidth * 0.19, offsetHeight * 0.38, 120)
      ox = wide ? w * 0.72 : offsetLeft + offsetWidth / 2
      oy = wide ? h * 0.4 : offsetTop + offsetHeight / 2
      canvas.style.setProperty('--room-end', `${offsetTop + offsetHeight}px`) // where the lines start to fade
      // The jet turns about the point where the flow was solved, and is as long as the chord
      const half = Math.round(unit * 2.5) // whole pixels, or it would blur
      Object.assign(jetRef.current.style, { left: `${Math.round(ox) - half}px`, top: `${Math.round(oy - unit * 0.1) - half}px`, width: `${half * 2}px` })
      solve()
      draw()
    }

    turnRef.current = (degrees, across) => {
      if (flown && Math.abs(degrees - angle) + Math.abs(across - slope) < 0.02) return
      flown = true
      angle = degrees
      slope = across
      solve()
      if (reduced) draw()
    }

    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      if (!flown) turning += ((target - angle) * STIFFNESS - turning * 2 * Math.sqrt(STIFFNESS)) * dt
      if (!flown && (Math.abs(turning) > 0.02 || Math.abs(target - angle) > 0.02)) {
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
      if (!active || e.pointerType !== 'mouse' || flown) return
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
      setOnScreen(visible)
      run()
    })
    resize()
    sizes.observe(canvas)
    sizes.observe(roomRef.current)
    views.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      turnRef.current = null
      sizes.disconnect()
      views.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [active, reduced, flat])

  return (
    <>
      <canvas ref={canvasRef} className="flow" aria-hidden="true" />
      <div ref={roomRef} className="jet-room" aria-hidden="true" />
      <div ref={jetRef} className="jet" aria-hidden="true" hidden={flat}>
        <Guard onFail={onFail}>
          <Suspense fallback={null}><Gulfstream3D running={active && onScreen} still={Boolean(reduced)} level={stacked} onTurn={onTurn} /></Suspense>
        </Guard>
      </div>
      <p className="flow-note" aria-hidden="true">
        Angle of attack <span ref={readoutRef} className="num" />
        <br />
        {flat ? 'Move your pointer up or down to tilt the wing' : 'Drag to rotate the G700 · Move pointer to tilt'}
      </p>
    </>
  )
}
