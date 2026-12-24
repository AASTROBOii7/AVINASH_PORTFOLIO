import { COAST, DOTS } from '../data/land.js'

const RAD = Math.PI / 180
const TAU = Math.PI * 2

/** The globe's radius at zoom 1, as a share of its square canvas. Leaves room for the glow. */
export const RADIUS = 0.4

const toVector = (lat, lon) => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
]

let land = null
function loadLand() {
  if (land) return land
  const dots = []
  DOTS.split(';').forEach((row, i) => {
    const runs = row.split(',').map((n) => parseInt(n, 36))
    const count = runs.reduce((a, b) => a + b, 0)
    let col = 0
    runs.forEach((run, k) => {
      if (k % 2) for (let j = 0; j < run; j++) dots.push(...toVector(i - 89.5, -180 + ((col + j + 0.5) * 360) / count))
      col += run
    })
  })
  const coast = COAST.split(';').map((line) => {
    const steps = line.match(/-?\d+/g)
    const points = new Float32Array((steps.length / 2) * 3)
    let lon = 0
    let lat = 0
    for (let i = 0; i < steps.length; i += 2) {
      lon += +steps[i]
      lat += +steps[i + 1]
      points.set(toVector(lat / 10, lon / 10), (i / 2) * 3)
    }
    return points
  })
  land = { dots: new Float32Array(dots), coast }
  return land
}

/** Returns a function that puts a unit vector on screen: [x, y, depth], where depth > 0 faces us. */
function camera({ x, y, r, lat, lon }) {
  const [sa, ca, so, co] = [Math.sin(lat * RAD), Math.cos(lat * RAD), Math.sin(lon * RAD), Math.cos(lon * RAD)]
  return (px, py, pz) => {
    const flat = px * co + py * so
    return [x + r * (py * co - px * so), y - r * (pz * ca - flat * sa), flat * ca + pz * sa]
  }
}

export function pinsOnScreen(regions, view) {
  const project = camera(view)
  return regions.flatMap((region) => region.places.map((place) => {
    const [x, y, depth] = project(...toVector(...place.at))
    return { region, place, x, y, depth }
  }))
}

/**
 * Draws the globe centred on x, y with radius r, facing lat, lon.
 * `focus` is the region being looked at (its places get names) or 'world'.
 * `names` fades the names, and `size` is the canvas width, which decides if they fit.
 */
export function drawGlobe(ctx, { regions, focus = 'world', active, hover, names = 1, size, ...view }) {
  const { x, y, r } = view
  const { dots, coast } = loadLand()
  const project = camera(view)
  const { width, height } = ctx.canvas
  const seen = (px, py) => px > -5 && py > -5 && px < width + 5 && py < height + 5

  // Atmosphere, then the ocean, lit from the upper left
  const air = ctx.createRadialGradient(x, y, r * 0.97, x, y, r * 1.17)
  air.addColorStop(0, 'rgba(91,224,245,0.42)')
  air.addColorStop(0.3, 'rgba(110,140,255,0.17)')
  air.addColorStop(1, 'rgba(124,131,255,0)')
  ctx.fillStyle = air
  ctx.beginPath()
  ctx.arc(x, y, r * 1.17, 0, TAU)
  ctx.fill()
  const sea = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r)
  sea.addColorStop(0, '#1d2c5e')
  sea.addColorStop(0.55, '#111737')
  sea.addColorStop(0.9, '#0a0d20')
  sea.addColorStop(1, '#16315a')
  ctx.fillStyle = sea
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()

  // Land: dots that thin out toward the edge, inside fine coastlines
  const dot = Math.max(0.35, Math.min(2.2, r * 0.0036))
  const [middle, edge] = [new Path2D(), new Path2D()]
  for (let i = 0; i < dots.length; i += 3) {
    const [px, py, depth] = project(dots[i], dots[i + 1], dots[i + 2])
    if (depth < 0.06 || !seen(px, py)) continue
    const path = depth > 0.45 ? middle : edge
    if (dot < 1.3) path.rect(px - dot, py - dot, dot * 2, dot * 2)
    else {
      path.moveTo(px + dot, py)
      path.arc(px, py, dot, 0, TAU)
    }
  }
  ctx.fillStyle = 'rgba(160,180,255,0.7)'
  ctx.fill(middle)
  ctx.fillStyle = 'rgba(140,160,255,0.36)'
  ctx.fill(edge)

  ctx.beginPath()
  for (const line of coast) {
    let drawing = false
    for (let i = 0; i < line.length; i += 3) {
      const [px, py, depth] = project(line[i], line[i + 1], line[i + 2])
      if (depth < 0) drawing = false
      else if (drawing) ctx.lineTo(px, py)
      else {
        ctx.moveTo(px, py)
        drawing = true
      }
    }
  }
  ctx.strokeStyle = 'rgba(150,215,250,0.42)'
  ctx.lineWidth = Math.min(1, r / 160)
  ctx.lineJoin = 'round'
  ctx.stroke()

  // Places
  const small = size < 560
  const pin = Math.min(focus === 'world' ? (small ? 1.7 : 2.5) : 3.6, r * 0.02)
  ctx.font = `500 ${small ? 11 : 13}px Inter, system-ui, sans-serif`
  ctx.textBaseline = 'middle'
  const write = (text, px, py, side, alpha, color = '#f1f2f8') => {
    ctx.globalAlpha = alpha
    ctx.textAlign = side === 'left' ? 'right' : 'left'
    const at = px + (side === 'left' ? -1 : 1) * (pin + 6)
    ctx.strokeStyle = 'rgba(8,10,24,0.85)'
    ctx.lineWidth = 3.5
    ctx.strokeText(text, at, py)
    ctx.fillStyle = color
    ctx.fillText(text, at, py)
    ctx.globalAlpha = 1
  }
  const pins = pinsOnScreen(regions, view).filter((p) => p.depth > 0.05)
  for (const { place, x: px, y: py, depth } of pins) {
    const on = active === place.name || hover === place.name
    ctx.globalAlpha = Math.min(1, depth * 4)
    ctx.fillStyle = on ? 'rgba(91,224,245,0.55)' : 'rgba(91,224,245,0.28)'
    ctx.beginPath()
    ctx.arc(px, py, pin * (on ? 3 : 2.2), 0, TAU)
    ctx.fill()
    ctx.fillStyle = on ? '#ffffff' : '#5be0f5'
    ctx.beginPath()
    ctx.arc(px, py, pin, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  for (const { region, place, x: px, y: py, depth } of pins) {
    const on = active === place.name || hover === place.name
    const named = on || focus === region.id || (focus === 'world' && !small && !region.label)
    if (named) write(place.name, px, py + (focus === region.id ? (place.drop ?? 0) * (small ? 0.75 : 1) : 0), place.side, names * Math.min(1, depth * 3), on ? '#5be0f5' : undefined)
  }
  if (focus === 'world' && !small) {
    for (const region of regions) {
      if (!region.label) continue
      const [px, py, depth] = project(...toVector(...region.label))
      if (depth > 0.05) write(region.name, px, py, 'right', names * Math.min(1, depth * 3))
    }
  }
}
