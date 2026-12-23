import { clamp, easeAperture, fallAt, figureSize } from './fall.js'

// Points on the figure (relative to its centre, in figure widths) that leave trails.
const TRAILS = [[-0.36, 0], [-0.2, -0.24], [-0.1, 0.1], [0.04, 0.12], [0.16, 0.08], [0.3, -0.18], [0.42, -0.1]]
const TAU = Math.PI * 2

export function makeStars(count) {
  return Array.from({ length: count }, () => {
    const angle = Math.random() * TAU
    const radius = 0.05 + Math.sqrt(Math.random()) * 0.95
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      depth: Math.random(),
      size: 0.4 + Math.random() * 1.1,
      color: ['244,244,246', '244,244,246', '124,131,255', '91,224,245'][Math.floor(Math.random() * 4)],
    }
  })
}

const travel = (t) => 0.035 * t + 0.006 * t ** 3

/** Draws one frame. `openAt` and `openFor` (seconds) say when the void opens. */
export function drawScene(ctx, { w, h, t, stars, openAt, openFor }) {
  const cx = w / 2
  const cy = h / 2
  const reach = Math.hypot(w, h) / 2
  const boy = fallAt(t, w, h)
  const size = figureSize(w, h)
  const opened = clamp((t - openAt) / openFor)

  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#050507'
  ctx.fillRect(0, 0, w, h)

  // A faint light at the bottom of the void
  const glow = clamp((t - 1) / 2.3) * 0.4
  if (glow > 0) {
    const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach * 0.55)
    light.addColorStop(0, `rgba(91,224,245,${glow * 0.5})`)
    light.addColorStop(0.18, `rgba(124,131,255,${glow * 0.36})`)
    light.addColorStop(1, 'rgba(124,131,255,0)')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, w, h)
  }

  // Dust drifts past, then streaks as the fall speeds up
  const fadeIn = clamp(t / 0.7)
  const now = travel(t)
  const before = travel(t - 0.035)
  ctx.lineCap = 'round'
  for (const star of stars) {
    const z = 1 - ((star.depth + now) % 1)
    const near = 1 / (z * 1.6 + 0.12)
    const far = 1 / ((z + now - before) * 1.6 + 0.12)
    const x = cx + star.x * reach * 0.75 * near
    const y = cy + star.y * reach * 0.75 * near
    if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue
    ctx.strokeStyle = `rgba(${star.color},${fadeIn * clamp((1 - z) * 1.5) * 0.75})`
    ctx.lineWidth = star.size * Math.min(near * 0.7, 2.2)
    ctx.beginPath()
    ctx.moveTo(cx + star.x * reach * 0.75 * far, cy + star.y * reach * 0.75 * far)
    ctx.lineTo(x + 0.01, y)
    ctx.stroke()
  }

  // Motion trails follow the path he actually took, widening toward the camera
  const trailAlpha = 0.85 * clamp(t / 0.4) * (1 - clamp((t - openAt) / 0.4))
  if (trailAlpha > 0) {
    const steps = 18
    ctx.lineCap = 'butt' // round caps would overlap into beads
    TRAILS.forEach(([ox, oy], i) => {
      const span = 0.55 + (i % 3) * 0.2
      let previous = null
      for (let s = 0; s <= steps; s++) {
        const past = t - (s / steps) * span
        const at = fallAt(past, w, h)
        // Before the fall began, keep extending straight up.
        const lift = past < 0 ? past * h * 0.9 : 0
        const angle = (at.rotate * Math.PI) / 180
        const px = at.x + (ox * Math.cos(angle) - oy * Math.sin(angle)) * size * at.scale
        const py = at.y + (ox * Math.sin(angle) + oy * Math.cos(angle)) * size * at.scale + lift
        if (previous) {
          ctx.strokeStyle = `rgba(${i % 2 ? '91,224,245' : '150,156,255'},${trailAlpha * (1 - s / steps) ** 1.4})`
          ctx.lineWidth = Math.max(0.8, 2.2 * at.scale)
          ctx.beginPath()
          ctx.moveTo(previous[0], previous[1])
          ctx.lineTo(px, py)
          ctx.stroke()
        }
        previous = [px, py]
      }
    })
  }

  if (opened <= 0) return

  // The aperture: erase a soft-edged circle so the live page shows through.
  // Doing it here keeps the page itself on its own untouched layer.
  const ox = clamp(boy.x, 0, w)
  const oy = clamp(boy.y, 0, h)
  const full = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 90
  const r = Math.max(0.1, easeAperture(opened) * full)
  const soft = Math.min(80, r * 0.35)

  ctx.globalCompositeOperation = 'destination-out'
  const hole = ctx.createRadialGradient(ox, oy, r - soft, ox, oy, r)
  hole.addColorStop(0, 'rgba(0,0,0,1)')
  hole.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = hole
  ctx.beginPath()
  ctx.arc(ox, oy, r, 0, TAU)
  ctx.fill()

  ctx.globalCompositeOperation = 'source-over'
  const rim = (1 - opened) * clamp(opened * 8)
  const width = 30 + r * 0.25
  const halo = ctx.createRadialGradient(ox, oy, Math.max(0, r - soft), ox, oy, r + width)
  halo.addColorStop(0, 'rgba(91,224,245,0)')
  halo.addColorStop(soft / (soft + width), `rgba(91,224,245,${rim * 0.5})`)
  halo.addColorStop(1, 'rgba(124,131,255,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = `rgba(222,250,255,${rim})`
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(ox, oy, r, 0, TAU)
  ctx.stroke()
}
