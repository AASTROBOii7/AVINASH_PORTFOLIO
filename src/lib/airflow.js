// Potential flow around a Joukowski airfoil. The flow is solved around a circle
// (with circulation set by the Kutta condition), then mapped by z = c + 1/c.

const CX = -0.09
const CY = 0.09
const R = Math.hypot(1 - CX, CY)
const BETA = Math.asin(CY / R)

// Complex velocity around the circle at (x, y), for angle of attack a.
function flow(x, y, a) {
  const dx = x - CX
  const dy = y - CY
  const d2 = dx * dx + dy * dy
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  // R^2 e^{ia} / d^2
  const re2 = (dx * dx - dy * dy) / (d2 * d2)
  const im2 = (-2 * dx * dy) / (d2 * d2)
  const R2 = R * R
  // i G / (2 pi d)
  const k = 2 * R * Math.sin(a + BETA)
  return [
    cos - R2 * (cos * re2 - sin * im2) + (k * dy) / d2,
    -sin - R2 * (cos * im2 + sin * re2) + (k * dx) / d2,
  ]
}

// Circle plane to physical plane, turned so the oncoming wind stays level.
function toWing(x, y, a) {
  const d2 = x * x + y * y
  const zx = x + x / d2
  const zy = y - y / d2
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return [zx * cos + zy * sin, zy * cos - zx * sin]
}

/** One streamline from (x0, y0) to x1: points, plus arrival time and speed at each. */
export function streamline(x0, y0, x1, a) {
  const step = 0.09
  let x = x0 * Math.cos(a) - y0 * Math.sin(a)
  let y = x0 * Math.sin(a) + y0 * Math.cos(a)
  const points = [toWing(x, y, a)]
  const times = [0]
  const speeds = [1]
  for (let i = 0; i < 600; i++) {
    const [u1, v1] = flow(x, y, a)
    const m1 = Math.hypot(u1, v1) || 1
    const [u2, v2] = flow(x + (u1 / m1) * step * 0.5, y - (v1 / m1) * step * 0.5, a)
    const m2 = Math.hypot(u2, v2) || 1
    x += (u2 / m2) * step
    y -= (v2 / m2) * step
    const point = toWing(x, y, a)
    const previous = points[points.length - 1]
    const distance = Math.hypot(point[0] - previous[0], point[1] - previous[1])
    // dz/dt = |W| / |dz/dc|, and |dz/dc| is distance / step.
    const speed = Math.min(2.4, Math.max(0.2, (m2 * step) / Math.max(distance, 1e-4)))
    points.push(point)
    speeds.push(speed)
    times.push(times[times.length - 1] + distance / speed)
    if (point[0] > x1) break
  }
  return { points, times, speeds }
}

export function wingOutline(a) {
  return Array.from({ length: 121 }, (_, i) => {
    const angle = (i / 120) * Math.PI * 2 - BETA
    return toWing(CX + R * Math.cos(angle), CY + R * Math.sin(angle), a)
  })
}
