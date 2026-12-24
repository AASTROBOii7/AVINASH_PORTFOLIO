// The painted sky behind the pages in space.

export const TAU = Math.PI * 2
export const TINTS = ['255,255,255', '255,255,255', '205,222,255', '170,205,255', '255,226,196', '190,180,255']

/** The same "random" numbers every time, so a resize never reshuffles the sky. */
export function seeded(seed) {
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

// The sky takes a while to paint and always looks the same, so the last one is kept.
const kept = { canvas: null, key: '' }
export function skyFor(w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const key = `${w} ${h} ${dpr}`
  if (kept.key !== key) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d', { willReadFrequently: true }) // painted right now, not when first shown
    ctx.scale(dpr, dpr)
    paintSky(ctx, w, h)
    Object.assign(kept, { canvas, key })
  }
  return kept.canvas
}

/** Paints the sky ahead of time, so that arriving in space never waits for it. */
export const prepareSky = () => skyFor(document.documentElement.clientWidth, window.innerHeight)
