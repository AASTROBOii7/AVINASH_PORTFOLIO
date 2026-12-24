import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

const COLORS = ['91,224,245', '124,131,255', '167,139,250']
const DEPTH = 500 // half the depth of the cloud, in px
const LENS = 900 // distance from the eye to the middle of the cloud
const SPREAD = 1.9 // how far the cloud reaches past the screen edges
const REACH = 190 // how far the cursor's pull extends
const FADE = 160 // soft edge below the hero

const wrap = (v) => ((((v + 1) % 2) + 2) % 2) - 1

/** A cloud of points behind the page that turns with the cursor. It starts below the hero, which has the wing. */
export default function ParticleField({ active }) {
  const canvasRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const hero = document.getElementById('top')
    const count = window.innerWidth < 700 ? 300 : 900
    const points = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random() * 2 - 1,
      color: COLORS[i % COLORS.length],
    }))
    const cursor = { x: 0, y: 0, pull: 0, seen: false }
    const eased = { x: 0, y: 0, pull: 0 }
    let w, h
    let clock = 0
    let last = null
    let frame = 0
    let blank = true

    const draw = () => {
      const edge = hero.getBoundingClientRect().bottom
      if (edge >= h) {
        if (!blank) ctx.clearRect(0, 0, w, h)
        blank = true
        return
      }
      blank = false
      ctx.clearRect(0, 0, w, h)

      const yaw = (eased.x / w - 0.5) * 0.7 * eased.pull + Math.sin(clock * 0.1) * 0.08
      const pitch = (eased.y / h - 0.5) * -0.5 * eased.pull
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
      const rise = (window.scrollY / h) * 0.12 + clock * 0.006
      const near = []

      for (const p of points) {
        const x0 = p.x * SPREAD * w * 0.5
        const y0 = wrap(p.y - rise) * SPREAD * h * 0.5
        const z0 = p.z * DEPTH
        const x1 = x0 * cy + z0 * sy
        const z1 = z0 * cy - x0 * sy
        const y1 = y0 * cp - z1 * sp
        const z2 = z1 * cp + y0 * sp
        if (z2 < -LENS * 0.8) continue
        const scale = LENS / (LENS + z2)
        let x = w / 2 + x1 * scale
        let y = h / 2 + y1 * scale
        const dx = eased.x - x
        const dy = eased.y - y
        const grip = Math.max(0, 1 - Math.hypot(dx, dy) / REACH) * eased.pull
        x += dx * grip * 0.3
        y += dy * grip * 0.3
        if (x < -5 || x > w + 5 || y < edge || y > h + 5) continue

        const fade = Math.min(1, (y - edge) / FADE)
        const alpha = Math.min(0.9, Math.max(0.16, (scale - 0.5) * 0.75) + grip * 0.5) * fade
        ctx.fillStyle = `rgba(${p.color},${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, Math.min(3.2, 1.35 * scale * scale + grip * 0.6), 0, Math.PI * 2)
        ctx.fill()
        if (grip > 0.08) near.push([x, y, grip * fade])
      }

      // Points around the cursor join up
      ctx.lineWidth = 1
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          const gap = Math.hypot(near[i][0] - near[j][0], near[i][1] - near[j][1])
          if (gap > 100) continue
          ctx.strokeStyle = `rgba(124,170,255,${((1 - gap / 100) * Math.min(near[i][2], near[j][2]) * 0.9).toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(near[i][0], near[i][1])
          ctx.lineTo(near[j][0], near[j][1])
          ctx.stroke()
        }
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      clock += dt
      const ease = 1 - Math.exp(-dt * 6)
      eased.x += (cursor.x - eased.x) * ease
      eased.y += (cursor.y - eased.y) * ease
      eased.pull += (cursor.pull - eased.pull) * ease
      draw()
      frame = requestAnimationFrame(tick)
    }

    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      cursor.x = e.clientX
      cursor.y = e.clientY
      cursor.pull = 1
      if (!cursor.seen) Object.assign(eased, { x: cursor.x, y: cursor.y })
      cursor.seen = true
    }
    const leave = () => { cursor.pull = 0 }

    const sizes = new ResizeObserver(resize)
    resize()
    sizes.observe(canvas)
    if (reduced) {
      // A still cloud: only redrawn so it keeps clear of the hero
      window.addEventListener('scroll', draw, { passive: true })
    } else {
      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
      frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      window.removeEventListener('scroll', draw)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [active, reduced])

  return <canvas ref={canvasRef} className="particles" aria-hidden="true" />
}
