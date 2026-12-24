// The moving backgrounds of the poems, one per poem, drawn on a canvas.
// Each scene is setup(g) => draw(ctx, t): `t` is in seconds, and the same t always gives the same picture.
// Every picture leaves room for the poem (left, or the top on a phone) and for the podium.

const TAU = Math.PI * 2
const rnd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const mix = (a, b, k) => a + (b - a) * k
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
const blend = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], k)))
const rgb = (c) => `rgb(${c.join(',')})`
const many = (n, make) => Array.from({ length: Math.round(n) }, (_, i) => make(i))

/** The measures every scene is laid out with. `left` and `right` are the free spots beside the podium. */
export const measure = (w, h, dpr) => {
  const tall = w < 900
  return {
    w, h, dpr, tall,
    u: tall ? Math.min(h / 130, w / 60) : h / 100,
    left: w * (tall ? 0.13 : 0.59),
    podium: w * (tall ? 0.5 : 0.74),
    right: w * (tall ? 0.87 : 0.92),
  }
}

/** Something that never moves is painted once. */
function layer({ w, h, dpr }, paint) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * dpr))
  c.height = Math.max(1, Math.round(h * dpr))
  const ctx = c.getContext('2d')
  ctx.scale(dpr, dpr)
  paint(ctx)
  return (to) => to.drawImage(c, 0, 0, w, h)
}

function sky(ctx, { w, h }, ...stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  stops.forEach(([at, color]) => g.addColorStop(at, Array.isArray(color) ? rgb(color) : color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

function glow(ctx, x, y, r, color, alpha) {
  if (alpha <= 0 || r <= 0) return
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${color},${alpha})`)
  g.addColorStop(0.35, `rgba(${color},${alpha * 0.36})`)
  g.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

function dot(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0, r), 0, TAU)
  ctx.fill()
}

/** Ground from edge to edge, as high as `top(x)`. */
function land(ctx, { w, h }, top, fill) {
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, top(x))
  ctx.lineTo(w + 12, h)
  ctx.fillStyle = fill
  ctx.fill()
}

/** The ground the podium stands on. */
const foot = ({ w, h, podium, tall }, rise = 0.12) => (x) => h * (1 - rise * Math.exp(-(((x - podium) / (w * (tall ? 0.55 : 0.3))) ** 2))) + Math.sin(x / 37) * 1.5

/** Darkens the side the poem is on, so that it can be read. */
function shade(ctx, { w, h, tall }, alpha, color = '5,6,14') {
  const g = tall ? ctx.createLinearGradient(0, 0, 0, h * 0.85) : ctx.createLinearGradient(0, 0, w * 0.7, 0)
  g.addColorStop(0, `rgba(${color},${alpha})`)
  g.addColorStop(0.68, `rgba(${color},${alpha * 0.85})`)
  g.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

const makeStars = ({ w, h }, n, low, seed = 0) => many((n * w * h) / 1e6, (i) => ({
  x: rnd(i + seed) * w, y: rnd(i + seed + 0.37) ** 1.2 * h * low, r: 0.4 + rnd(i + seed + 0.71) ** 5 * 1.5, p: i * 1.7,
}))
function drawStars(ctx, stars, t, alpha = 1, tint = '225,234,255') {
  for (const s of stars) {
    ctx.fillStyle = `rgba(${tint},${alpha * (0.5 + 0.4 * Math.sin(t * (0.6 + (s.p % 1)) + s.p))})`
    dot(ctx, s.x, s.y, s.r)
  }
}

/** Someone standing with their back to us. `y` is at the feet. */
function person(ctx, x, y, size, { hair = '#07070b', top = '#07070b', legs = '#07070b', long = false } = {}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 100, size / 100)
  ctx.lineCap = 'round'
  ctx.strokeStyle = legs
  ctx.lineWidth = 9
  ctx.beginPath()
  ctx.moveTo(-5, -48); ctx.lineTo(-6, -4); ctx.moveTo(5, -48); ctx.lineTo(6, -4)
  ctx.stroke()
  ctx.fillStyle = top
  ctx.beginPath()
  ctx.moveTo(-5, -84)
  ctx.bezierCurveTo(-17, -82, -15, -66, -14, -44)
  if (long) { ctx.lineTo(-17, -26); ctx.lineTo(17, -26) }
  ctx.lineTo(14, -44)
  ctx.bezierCurveTo(15, -66, 17, -82, 5, -84)
  ctx.fill()
  ctx.strokeStyle = top
  ctx.lineWidth = 6.5
  ctx.beginPath()
  ctx.moveTo(-13, -76); ctx.lineTo(-17, -46); ctx.moveTo(13, -76); ctx.lineTo(17, -46)
  ctx.stroke()
  ctx.fillStyle = hair
  dot(ctx, 0, -92, 8.6)
  if (long) { ctx.beginPath(); ctx.ellipse(0, -84, 8.5, 14, 0, 0, TAU); ctx.fill() }
  ctx.restore()
}

/** Swaying grass, stroked a few blades at a time: far quicker to paint than one huge path. */
function grass({ w }, top, n, height, shades, seed = 0) {
  const sets = shades.map((color, k) => ({
    color,
    blades: many(n / shades.length, (i) => { const j = i * 7 + k + seed; const x = rnd(j) * w; return { x, y: top(x) + rnd(j + 0.3) * height * 0.9, h: height * (0.45 + rnd(j + 0.6) * 0.75), lean: rnd(j + 0.9) - 0.5 } }),
  }))
  return (ctx, t) => {
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(1, height / 22)
    for (const { color, blades } of sets) {
      ctx.strokeStyle = color
      ctx.beginPath()
      for (const [i, b] of blades.entries()) {
        if (i % 12 === 11) { ctx.stroke(); ctx.beginPath() }
        const bend = b.h * (b.lean * 0.7 + 0.16 * Math.sin(t * 1.1 + b.x / 130) + 0.05 * Math.sin(t * 2.7 + b.x / 19))
        ctx.moveTo(b.x, b.y)
        ctx.quadraticCurveTo(b.x + bend * 0.2, b.y - b.h * 0.6, b.x + bend, b.y - b.h)
      }
      ctx.stroke()
    }
  }
}

function lamp(ctx, x, y, height, reach, color, light, bright = 1) {
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(1.2, height / 45)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y); ctx.lineTo(x, y - height * 0.93); ctx.lineTo(x + reach, y - height)
  ctx.stroke()
  if (!light) return
  glow(ctx, x + reach, y - height, height * 0.55, light, 0.55 * bright)
  ctx.fillStyle = `rgba(250,255,225,${bright})`
  dot(ctx, x + reach, y - height, Math.max(1.3, height / 42))
}

/** 1. Two people at the edge of the world, under one lamp, while the stars line up. */
function dusk(g) {
  const { w, h, u, right, left, tall } = g
  const horizon = h * (tall ? 0.8 : 0.76)
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#06070d'], [0.36, '#100d13'], [0.58, '#33190f'], [horizon / h - 0.03, '#8d4218'], [horizon / h, '#a85320'], [1, '#050507'])
  })
  const front = layer(g, (ctx) => {
    land(ctx, g, (x) => horizon - u * (0.5 + 1.1 * rnd(Math.floor(x / 26)) * (0.4 + 0.6 * Math.sin(x / 170) ** 2)), '#070609')
    const pole = tall ? left * 0.75 : left
    lamp(ctx, pole, h * 0.95, h * (tall ? 0.16 : 0.62), u * 5, '#09080b')
  })
  const field = grass(g, (x) => horizon + (x % 7), w / 7, u * 5, ['#070609', '#0c090a'])
  const stars = makeStars(g, 90, 0.6)
  // Seven that begin scattered, and come to rest on one arc
  const seven = many(7, (i) => ({
    from: [w * (tall ? rnd(i + 3) : mix(0.5, 0.98, rnd(i + 3))), h * mix(0.1, 0.5, rnd(i + 9))],
    to: [w * (tall ? mix(0.12, 0.88, i / 6) : mix(0.62, 0.95, i / 6)), h * (tall ? 0.12 : 0.34) - Math.sin((i / 6) * Math.PI) * h * (tall ? 0.03 : 0.16)],
  }))
  const size = u * (tall ? 13 : 15)
  return (ctx, t) => {
    back(ctx)
    drawStars(ctx, stars, t, 0.7)
    const c = t % 30
    const k = smooth(3, 13, c) * (1 - smooth(25, 30, c))
    const at = seven.map(({ from, to }) => [mix(from[0], to[0], k), mix(from[1], to[1], k)])
    ctx.strokeStyle = `rgba(255,226,180,${0.35 * smooth(0.9, 1, k)})`
    ctx.lineWidth = 1
    ctx.beginPath()
    at.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.stroke()
    at.forEach(([x, y], i) => {
      glow(ctx, x, y, u * 2.6, '255,226,180', 0.4 + 0.35 * k)
      ctx.fillStyle = '#fff6e6'
      dot(ctx, x, y, 1.5 + 0.5 * Math.sin(t * 1.5 + i))
    })
    front(ctx)
    const pole = (tall ? left * 0.75 : left) + u * 5
    const py = h * 0.95 - h * (tall ? 0.16 : 0.62)
    const hum = 0.92 + 0.08 * Math.sin(t * 2.3)
    glow(ctx, pole, py, u * (tall ? 14 : 26), '170,215,120', 0.24 * hum)
    glow(ctx, pole, py, u * 6, '225,255,170', 0.95 * hum)
    ctx.fillStyle = '#fbffe9'
    dot(ctx, pole, py, u * 0.9)
    const feet = horizon + u * 6
    glow(ctx, right, feet - size * 0.6, size * 1.5, '255,150,70', 0.28 + 0.05 * Math.sin(t))
    field(ctx, t)
    person(ctx, right - size * 0.2, feet, size)
    person(ctx, right + size * 0.19, feet, size * 0.92, { long: true })
    land(ctx, g, foot(g, 0.1), '#040406')
  }
}

function trawler(ctx, x, y, size, tilt) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.scale(size / 100, size / 100)
  ctx.strokeStyle = '#3b3f45'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(41, -14); ctx.lineTo(41, -47); ctx.moveTo(41, -45); ctx.lineTo(-6, -17); ctx.moveTo(41, -42); ctx.lineTo(14, -15); ctx.moveTo(41, -36); ctx.lineTo(52, -36); ctx.lineTo(48, -14)
  ctx.moveTo(-16, -28); ctx.lineTo(-16, -38); ctx.moveTo(10, -14); ctx.lineTo(10, -31)
  ctx.stroke()
  ctx.fillStyle = '#2c6fae'
  ctx.fillRect(-36, -26, 23, 12)
  ctx.fillRect(-13, -24, 16, 3)
  ctx.fillStyle = '#e6e2d2'
  for (let i = 0; i < 4; i++) ctx.fillRect(-34 + i * 5.2, -24, 3.6, 4)
  ctx.fillStyle = '#d99a2b'
  ctx.fillRect(-40, -28, 28, 2.6)
  ctx.fillStyle = '#1f9a6b'
  ctx.beginPath()
  ctx.moveTo(-62, -20); ctx.quadraticCurveTo(-30, -13, 52, -15); ctx.lineTo(50, 3); ctx.lineTo(-40, 3)
  ctx.fill()
  ctx.fillStyle = '#6b3524'
  ctx.beginPath()
  ctx.moveTo(-43, 0); ctx.lineTo(51, -1); ctx.lineTo(50, 5); ctx.lineTo(-39, 5)
  ctx.fill()
  ctx.fillStyle = '#1c2024'
  dot(ctx, 16, -8, 3.6)
  dot(ctx, -24, -10, 3)
  ctx.restore()
}

/** 2. The sun meets the waves, the last ship leaves, the moon comes up, and someone waits. */
function sea(g) {
  const { w, h, u, left, right, podium, tall } = g
  const horizon = h * (tall ? 0.79 : 0.56)
  const sunX = tall ? w * 0.84 : podium
  const stars = makeStars(g, 170, horizon / h)
  const DAY = [[70, 112, 142], [150, 174, 184], [38, 104, 116], [12, 56, 64]]
  const SET = [[52, 48, 92], [238, 132, 84], [92, 74, 98], [14, 34, 52]]
  const NIGHT = [[5, 9, 24], [24, 42, 74], [14, 34, 56], [4, 14, 26]]
  const rows = 34
  return (ctx, t) => {
    const k = ((t + 3) % 48) / 48
    const night = smooth(0.32, 0.5, k) * (1 - smooth(0.9, 1, k))
    const dusky = smooth(0.02, 0.2, k)
    const c = DAY.map((d, i) => blend(blend(d, SET[i], k > 0.6 ? 0 : dusky), NIGHT[i], night))
    sky(ctx, g, [0, c[0]], [horizon / h, c[1]], [1, c[1]])
    drawStars(ctx, stars, t, night)
    const sunY = horizon + u * mix(-26, 9, smooth(0, 0.36, k))
    const sun = k > 0.6 ? smooth(0.93, 1, k) : 1
    const shownY = k > 0.6 ? horizon - u * 26 : sunY
    glow(ctx, sunX, shownY, u * 48, '255,190,120', 0.6 * sun * (1 - night))
    const moonY = horizon + u * mix(8, -34, smooth(0.38, 0.72, k))
    const moon = night * smooth(0.38, 0.44, k)
    glow(ctx, sunX, moonY, u * 34, '170,200,255', 0.42 * moon)
    const lights = () => {
      ctx.save()
      ctx.beginPath(); ctx.rect(0, 0, w, horizon); ctx.clip()
      ctx.fillStyle = `rgba(255,232,190,${sun * (1 - night)})`
      dot(ctx, sunX, shownY, u * 6)
      ctx.fillStyle = `rgba(240,244,255,${moon})`
      dot(ctx, sunX, moonY, u * 4.4)
      ctx.restore()
    }
    lights()

    const water = ctx.createLinearGradient(0, horizon, 0, h)
    water.addColorStop(0, rgb(blend(c[1], c[2], 0.55)))
    water.addColorStop(0.18, rgb(c[2]))
    water.addColorStop(1, rgb(c[3]))
    ctx.fillStyle = water
    ctx.fillRect(0, horizon, w, h)
    // Its light on the water, broken by the waves
    const light = Math.max(moon, sun * (1 - night) * (0.35 + 0.65 * dusky))
    ctx.fillStyle = `rgba(${night > 0.5 ? '205,222,255' : '255,206,146'},${0.4 * light})`
    for (let i = 0; i < 46; i++) {
      const d = i / 46
      const y = horizon + 2 + (h - horizon) * d ** 1.5
      const wide = u * (3 + 20 * d) * (0.5 + 0.5 * rnd(i)) * (0.7 + 0.3 * Math.sin(t * 1.4 + i * 2))
      ctx.fillRect(sunX - wide + Math.sin(t * 0.8 + i * 1.9) * u * (0.6 + 3 * d), y, wide * 2, 0.8 + 1.8 * d)
    }
    const away = smooth(0.06, 0.56, k)
    const seen = k > 0.6 ? smooth(0.93, 1, k) : 1 - smooth(0.48, 0.56, k)
    if (seen > 0) {
      ctx.globalAlpha = seen
      const size = u * mix(tall ? 20 : 34, 5, away)
      trawler(ctx, mix(tall ? w * 0.26 : left, tall ? w * 0.5 : w * 0.9, away), horizon + u * mix(7, 0.3, away) + Math.sin(t * 0.9) * size * 0.012, size, Math.sin(t * 0.7) * 0.02)
      ctx.globalAlpha = 1
    }
    for (let i = 0; i < rows; i++) {
      const d = (i + 1) / rows
      const y = horizon + (h - horizon) * d ** 1.7
      ctx.strokeStyle = i % 2 ? `rgba(255,255,255,${0.05 + 0.08 * d})` : `rgba(0,12,24,${0.08 + 0.2 * d})`
      ctx.lineWidth = 0.7 + 3.4 * d * d
      ctx.beginPath()
      const step = 14 + 16 * d
      for (let x = 0; x <= w + step; x += step) {
        const v = Math.sin(x / (22 + 120 * d) + t * (0.5 + d * 0.5) + i * 2.4) + 0.6 * Math.sin(x / (9 + 47 * d) - t * 0.8 + i)
        ctx.lineTo(x, y + v * (0.5 + 5 * d * d) * (h / 768))
      }
      ctx.stroke()
    }
    // The last of land
    land(ctx, g, (x) => foot(g, 0.13)(x) - h * 0.05 * smooth(w * 0.6, w, x), rgb(blend([52, 44, 42], [8, 11, 18], Math.max(night, dusky * 0.6))))
    person(ctx, right, h * (tall ? 0.955 : 0.915), u * 14, { hair: '#0a0a10', top: rgb(blend([214, 208, 198], [84, 98, 128], Math.max(night, dusky * 0.4))), legs: '#15161f' })
    shade(ctx, g, 0.5)
    if (tall) lights()
  }
}

/** 3. A crescent, tilted like a smile, and the gold stars around it. */
function crescent(g) {
  const { w, h, u, podium, tall } = g
  const [mx, my, r] = tall ? [w * 0.85, h * 0.86, w * 0.11] : [podium, h * 0.27, u * 17]
  const box = r * 2.4
  const moon = layer({ w: box, h: box, dpr: g.dpr }, (ctx) => {
    ctx.translate(box / 2, box / 2)
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, TAU)
    ctx.clip()
    ctx.fillStyle = '#e9e0e4'
    ctx.fillRect(-r, -r, r * 2, r * 2)
    for (let i = 0; i < 46; i++) glow(ctx, (rnd(i) * 2 - 1) * r, (rnd(i + 0.4) * 2 - 1) * r, r * (0.1 + 0.4 * rnd(i + 0.8)), i % 3 ? '150,124,136' : '255,252,250', 0.28)
    ctx.restore()
    // The night side, with a soft edge
    ctx.globalCompositeOperation = 'destination-out'
    const [nx, ny, nr] = [r * 0.5, -r * 0.5, r * 1.02]
    const g2 = ctx.createRadialGradient(nx, ny, nr * 0.86, nx, ny, nr * 1.06)
    g2.addColorStop(0, '#000')
    g2.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g2
    ctx.fillRect(-box / 2, -box / 2, box, box)
  })
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#030309'], [0.6, '#0a0813'], [1, '#17101f'])
    glow(ctx, w * 0.95, h * 0.95, h * 0.7, '120,64,110', 0.2)
  })
  const stars = makeStars(g, 260, 1)
  const gold = many(tall ? 9 : 15, (i) => ({ x: w * (tall ? rnd(i + 40) : mix(0.48, 0.98, rnd(i + 40))), y: h * mix(0.1, 0.85, rnd(i + 61)), r: u * (0.7 + 1.5 * rnd(i + 80)), p: i * 2.1 })).filter((s) => Math.hypot(s.x - mx, s.y - my) > r * 1.2)
  return (ctx, t) => {
    back(ctx)
    drawStars(ctx, stars, t, 0.9)
    const breath = 0.5 + 0.5 * Math.sin(t * 0.7)
    glow(ctx, mx - r * 0.3, my + r * 0.3, r * 3.4, '255,214,226', 0.2 + 0.1 * breath)
    ctx.save()
    ctx.translate(mx, my)
    ctx.rotate(Math.sin(t * 0.25) * 0.07)
    ctx.translate(-box / 2, -box / 2)
    moon(ctx)
    ctx.restore()
    for (const s of gold) {
      const k = Math.max(0, Math.sin(t * 0.9 + s.p)) ** 2
      const y = s.y - Math.sin(t * 0.3 + s.p) * u
      const arm = s.r * (0.5 + k)
      glow(ctx, s.x, y, arm * 4, '255,200,80', 0.45 * k)
      ctx.fillStyle = `rgba(255,214,102,${0.25 + 0.75 * k})`
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU
        const d = i % 2 ? arm * 0.24 : arm
        ctx.lineTo(s.x + Math.sin(a) * d, y - Math.cos(a) * d)
      }
      ctx.fill()
    }
    // A pool that holds the same light
    land(ctx, g, foot(g, 0.12), '#07060d')
    if (!tall) for (let i = 0; i < 9; i++) {
      const wide = r * (0.9 - i * 0.07) * (0.7 + 0.3 * Math.sin(t * 1.3 + i * 1.8))
      ctx.fillStyle = `rgba(255,224,232,${0.15 - i * 0.012})`
      ctx.fillRect(podium - wide + Math.sin(t + i) * 5, h * 0.93 + i * u * 0.8, wide * 2, 1.4)
    }
  }
}

function pine(ctx, x, y, size, color, seed) {
  ctx.fillStyle = color
  ctx.fillRect(x - size * 0.011, y - size * 0.2, size * 0.022, size * 0.2)
  ctx.beginPath()
  ctx.moveTo(x, y - size)
  const side = (dir) => {
    for (let i = 0; i <= 15; i++) {
      const d = dir > 0 ? i / 15 : 1 - i / 15
      const reach = size * (0.02 + 0.2 * d) * (0.75 + 0.5 * rnd(seed + i + dir * 40))
      const py = y - size * (1 - d * 0.88)
      if (dir > 0) { ctx.lineTo(x + reach * 0.45, py - size * 0.012); ctx.lineTo(x + reach, py + size * 0.03) } else { ctx.lineTo(x - reach, py + size * 0.03); ctx.lineTo(x - reach * 0.45, py - size * 0.012) }
    }
  }
  side(1)
  // The lowest boughs hang unevenly
  for (let i = 1; i < 14; i++) ctx.lineTo(x + size * 0.2 * (1 - i / 7), y - size * (i % 2 ? 0.13 + 0.03 * rnd(seed + i) : 0.07 + 0.04 * rnd(seed + i)))
  side(-1)
  ctx.fill()
}

/** 4. A white path between dark pines. The storm calms, and a light grows at the end of it. */
function forest(g) {
  const { w, h, u, podium, tall } = g
  const end = h * (tall ? 0.7 : 0.6)
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#5b6067'], [end / h, '#8d9298'], [1, '#8d9298'])
    for (let i = 0; i < 50; i++) pine(ctx, rnd(i) * w, end + u * 2, u * (16 + 14 * rnd(i + 0.5)), `rgba(92,98,105,${0.35 + 0.3 * rnd(i + 0.2)})`, i)
  })
  const front = layer(g, (ctx) => {
    const snow = ctx.createLinearGradient(0, end, 0, h)
    snow.addColorStop(0, '#9a9fa5'); snow.addColorStop(0.5, '#a9aeb4'); snow.addColorStop(1, '#7d838b')
    ctx.beginPath()
    ctx.moveTo(0, h); ctx.lineTo(0, end + u * 5)
    ctx.quadraticCurveTo(podium * 0.6, end + u * 2, podium, end); ctx.quadraticCurveTo(w * 0.9, end + u * 2, w, end + u * 5); ctx.lineTo(w, h)
    ctx.fillStyle = snow
    ctx.fill()
    // Trees close in from far to near, leaving the path open
    for (let i = 0; i < 30; i++) {
      const d = i / 29
      const gap = u * mix(3.5, tall ? 26 : 34, d ** 1.4)
      const shadeOf = Math.round(mix(74, 17, d ** 0.7))
      const color = `rgb(${shadeOf},${shadeOf + 3},${shadeOf + 6})`
      for (const dir of [-1, 1]) {
        const spread = dir < 0 && !tall ? 2.1 : 1
        for (let j = 0; j < (dir < 0 && !tall ? 3 : 1); j++) pine(ctx, podium + dir * (gap + j * gap * 0.75 * spread + rnd(i * 3 + dir + j) * u * 4), end + u * mix(1, 30, d ** 1.6), u * mix(17, 88, d ** 1.3), color, i * 11 + dir + j * 5)
      }
      // Snow lies over the feet of each row
      ctx.fillStyle = snow
      const low = end + u * mix(1, 30, d ** 1.6)
      for (let n = 0; n < 9; n++) { ctx.beginPath(); ctx.ellipse(podium + (rnd(n + i * 9) * 2 - 1) * w * 0.8, low + u * 1.5 * d, u * mix(6, 30, d), u * mix(0.8, 5, d), 0, 0, TAU); ctx.fill() }
    }
    land(ctx, g, (x) => foot(g, 0.14)(x) - u * 3, '#8b9198')
    for (let i = 0; i < 24; i++) { ctx.fillStyle = 'rgba(60,66,76,0.12)'; ctx.beginPath(); ctx.ellipse(rnd(i) * w, h * (0.92 + 0.08 * rnd(i + 0.4)), u * 8 * rnd(i + 0.7), u * 0.7, 0, 0, TAU); ctx.fill() }
  })
  const flakes = many(tall ? 130 : 260, (i) => ({ x: rnd(i), y: rnd(i + 0.33), near: 0.3 + 0.7 * rnd(i + 0.66), p: i }))
  return (ctx, t) => {
    const c = t % 36
    const hope = smooth(5, 19, c) * (1 - smooth(31, 36, c))
    back(ctx)
    glow(ctx, podium, end - u * 5, u * mix(12, 62, hope), '255,214,150', 0.25 + 0.75 * hope)
    front(ctx)
    glow(ctx, podium, end - u * 3, u * mix(4, 26, hope), '255,240,208', 0.95 * hope)
    glow(ctx, podium, h * 0.86, u * 45, '255,206,140', 0.32 * hope)
    // Wind is the storm; its path is the integral of its strength, so flakes never jump
    const blown = (c - (19 * smooth(0, 19, c)) * 0.55) * 0.085 + Math.sin(t * 0.4) * 0.01
    ctx.fillStyle = '#f7f8fa'
    for (const f of flakes) {
      const x = (((f.x + blown * f.near + Math.sin(t * 0.8 + f.p) * 0.006) % 1) + 1) % 1
      const y = (f.y + t * 0.055 * f.near) % 1
      ctx.globalAlpha = 0.25 + 0.6 * f.near
      dot(ctx, x * w, y * h, f.near * (tall ? 1.8 : 2.3))
    }
    ctx.globalAlpha = 1
    shade(ctx, g, 0.66, '10,12,17')
  }
}

/** 5. A light grows on a tall mast. It was a flame all along, and it burns down to the ground. */
function ember(g) {
  const { w, h, u, left, right, tall } = g
  const x = tall ? right : w * 0.905
  const top = h * (tall ? 0.7 : 0.3)
  const base = h * 0.985
  const back = layer(g, (ctx) => sky(ctx, g, [0, '#0a111e'], [0.55, '#27344a'], [1, '#141b29']))
  const mast = layer(g, (ctx) => {
    const m = ctx.createLinearGradient(x - u, 0, x + u, 0)
    m.addColorStop(0, '#070a12'); m.addColorStop(0.7, '#1c2334'); m.addColorStop(1, '#4a4450')
    ctx.fillStyle = m
    ctx.beginPath()
    ctx.moveTo(x - u * 0.6, top); ctx.lineTo(x + u * 0.6, top); ctx.lineTo(x + u * 1.2, h); ctx.lineTo(x - u * 1.2, h)
    ctx.fill()
    ctx.strokeStyle = '#080b13'
    ctx.fillStyle = '#080b13'
    ctx.lineWidth = u * 0.4
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2
      const [lx, ly] = [x + Math.cos(a) * u * (tall ? 6 : 10), top + Math.sin(a) * u * 3.6]
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(lx, ly); ctx.stroke()
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(Math.cos(a) * 0.5); ctx.fillRect(-u * 1.3, -u * 2, u * 2.6, u * 2.1); ctx.restore()
    }
  })
  const sparks = many(70, (i) => ({ p: rnd(i), side: rnd(i + 0.5) - 0.5, speed: 0.12 + 0.16 * rnd(i + 0.8) }))
  return (ctx, t) => {
    const c = (t + 2) % 34
    const grow = smooth(1, 15, c)
    const burn = smooth(15, 28, c)
    const out = 1 - smooth(28, 32, c)
    const y = mix(top - u * 2, base - u * 5, burn)
    const size = u * mix(0.6, tall ? 7 : 11, grow) * mix(1, 0.8, burn) * out
    const warm = `255,${Math.round(mix(232, 150, smooth(10, 18, c)))},${Math.round(mix(190, 70, smooth(10, 18, c)))}`
    back(ctx)
    ctx.fillStyle = `rgba(3,5,11,${0.72 * (1 - grow * out)})`
    ctx.fillRect(0, 0, w, h)
    const flick = 0.93 + 0.05 * Math.sin(t * 9) + 0.04 * Math.sin(t * 15.7)
    glow(ctx, x, y, u * (tall ? 60 : 105) * grow * flick, warm, 0.6 * out * grow)
    mast(ctx)
    // What has burned glows a little longer
    if (burn > 0) {
      const g2 = ctx.createLinearGradient(0, Math.max(top, y - u * 26), 0, y)
      g2.addColorStop(0, 'rgba(255,90,30,0)'); g2.addColorStop(1, `rgba(255,120,40,${0.85 * out})`)
      ctx.fillStyle = g2
      ctx.fillRect(x - u * 0.8, Math.max(top, y - u * 26), u * 1.6, Math.min(u * 26, y - top))
    }
    glow(ctx, x, y, size * 2.6, warm, 0.95 * out)
    if (size > 0.5) for (const [scale, color] of [[1, 'rgba(255,118,36,0.8)'], [0.7, 'rgba(255,184,74,0.9)'], [0.38, '#fff4d2']]) {
      const s = size * scale
      const lick = Math.sin(t * 6 + scale * 4) * s * 0.18
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(x, y + s * 0.6)
      ctx.bezierCurveTo(x - s * 0.95, y + s * 0.45, x - s * 0.5, y - s * 0.7, x + lick, y - s * (1.7 + 0.2 * Math.sin(t * 8)))
      ctx.bezierCurveTo(x + s * 0.4, y - s * 0.6, x + s * 0.95, y + s * 0.45, x, y + s * 0.6)
      ctx.fill()
    }
    const lively = smooth(11, 17, c) * out
    for (const s of sparks) {
      const k = (t * s.speed + s.p) % 1
      ctx.fillStyle = `rgba(255,${Math.round(190 - 100 * k)},80,${lively * Math.sin(k * Math.PI)})`
      dot(ctx, x + s.side * u * 34 * k + Math.sin(t * 2 + s.p * 30) * u, y - k * u * 34, 1 + 1.4 * (1 - k))
    }
    land(ctx, g, foot(g, 0.11), '#05070d')
    glow(ctx, x, h * 0.98, u * 40, warm, 0.35 * burn * out)
    if (!tall) person(ctx, left, h * 0.965, u * 13, { hair: '#030409', top: '#04060c', legs: '#030409' })
  }
}

const heart = (ctx, r) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.9, r * 1.1, 0, r * 1.9); ctx.bezierCurveTo(r * 0.9, r * 1.1, r * 1.1, -r * 0.3, 0, 0); ctx.fill() }

/** 6. The nearest star goes down behind the meadow, and comes back. */
function meadow(g) {
  const { w, h, u, podium, tall } = g
  const horizon = h * (tall ? 0.72 : 0.6)
  const sunX = tall ? w * 0.66 : w * 0.62
  const stars = makeStars(g, 130, 0.6)
  const far = grass(g, (x) => horizon + u * (1 + Math.sin(x / 90) * 0.6), w / 4, u * 4, ['#5a4a24', '#6d5a2a', '#453b20'], 5)
  const middle = grass(g, (x) => horizon + u * (11 + Math.sin(x / 140)), w / 3, u * 11, ['#3d4a1b', '#596022', '#2c3816', '#6a6a28'], 90)
  const near = grass(g, () => h * 0.95, w / 4, u * 17, ['#1a240f', '#2b3814', '#0f170b', '#3f4a1a'], 300)
  const heads = many(tall ? 7 : 13, (i) => ({ x: w * (tall ? mix(0.68, 1, rnd(i + 7)) : mix(0.8, 0.99, rnd(i + 7))), h: u * (24 + 20 * rnd(i + 30)), p: i }))
  const leaves = many(tall ? 16 : 26, (i) => ({ on: Math.floor(rnd(i + 5) * 3), at: 0.35 + 0.65 * rnd(i + 17), r: u * (1.4 + 1.2 * rnd(i + 28)), p: i * 1.3 }))
  const bough = [[-0.42, 34], [0.03, 44], [0.38, 38]]
  const tx = tall ? w * 0.94 : w * 0.965
  return (ctx, t) => {
    const k = ((t + 2) % 44) / 44
    // Up, down behind the field, and up again
    const down = smooth(0.05, 0.42, k) * (1 - smooth(0.64, 0.97, k))
    sky(ctx, g, [0, blend([112, 150, 164], [14, 18, 44], down)], [(horizon / h) * 0.65, blend([196, 192, 160], [66, 48, 84], down)], [horizon / h, blend([250, 206, 128], [226, 112, 62], down)], [1, [40, 40, 20]])
    drawStars(ctx, stars, t, smooth(0.6, 1, down))
    const y = horizon + u * mix(-19, 8, down)
    glow(ctx, sunX, y, u * 62, '255,214,130', 0.75)
    ctx.fillStyle = '#fffbe6'
    dot(ctx, sunX, y, u * 5.4)
    const dim = 0.62 * down
    const ground = ctx.createLinearGradient(0, horizon, 0, h)
    ground.addColorStop(0, '#806a31'); ground.addColorStop(0.25, '#4a4d1f'); ground.addColorStop(1, '#141c0c')
    land(ctx, g, (x) => horizon + Math.sin(x / 200) * u * 0.6, ground)
    far(ctx, t)
    middle(ctx, t)
    glow(ctx, sunX, horizon + u * 4, u * 44, '255,206,110', 0.34 * (1 - down))
    // The young tree with heart-shaped leaves
    const sway = Math.sin(t * 0.8) * 0.018
    const root = horizon + u * 12
    ctx.strokeStyle = '#2b2415'
    ctx.lineCap = 'round'
    const tips = bough.map(([a, len], i) => {
      const ang = a + sway * (i + 1)
      const fork = root - u * (tall ? 12 : 18)
      const L = u * len * (tall ? 0.6 : 1)
      return { x: tx, y: fork, dx: Math.sin(ang) * L, dy: -Math.cos(ang) * L }
    })
    ctx.lineWidth = u * 0.8
    ctx.beginPath(); ctx.moveTo(tx, root); ctx.lineTo(tx, tips[0].y); ctx.stroke()
    ctx.lineWidth = u * 0.45
    ctx.beginPath()
    for (const b of tips) { ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.dx, b.y + b.dy) }
    ctx.stroke()
    for (const l of leaves) {
      const b = tips[l.on]
      ctx.save()
      ctx.translate(b.x + b.dx * l.at, b.y + b.dy * l.at)
      ctx.rotate((l.p % 2 > 1 ? 1 : -1) * 0.9 + 0.22 * Math.sin(t * 1.4 + l.p))
      ctx.fillStyle = l.p % 3 > 1.4 ? '#5c5423' : '#3c3d1c'
      heart(ctx, l.r)
      ctx.restore()
    }
    near(ctx, t)
    for (const s of heads) {
      const bend = u * (3 + 3 * Math.sin(t * 0.9 + s.p) + (s.p % 3) * 3) * (s.p % 2 ? 1 : -1)
      const y0 = h * 0.97
      ctx.strokeStyle = '#8c7f3c'
      ctx.lineWidth = Math.max(1, u * 0.2)
      ctx.beginPath(); ctx.moveTo(s.x, y0); ctx.quadraticCurveTo(s.x, y0 - s.h * 0.7, s.x + bend, y0 - s.h); ctx.stroke()
      ctx.fillStyle = '#33290f'
      ctx.beginPath(); ctx.ellipse(s.x + bend, y0 - s.h, u * 0.7, u * 1.1, bend * 0.02, 0, TAU); ctx.fill()
    }
    for (let i = 0; i < 26; i++) {
      const p = (rnd(i) + t * 0.012 * (1 + rnd(i + 0.3))) % 1
      ctx.fillStyle = `rgba(255,232,160,${(1 - down) * 0.6 * Math.sin(p * Math.PI)})`
      dot(ctx, (tall ? 0 : w * 0.4) + rnd(i + 0.6) * w * (tall ? 1 : 0.6) + Math.sin(t * 0.5 + i) * 14, horizon + u * 26 - p * u * 44, 1.4)
    }
    land(ctx, g, foot(g, 0.09), '#0f160a')
    ctx.fillStyle = `rgba(8,8,26,${dim})`
    ctx.fillRect(0, horizon, w, h)
    glow(ctx, podium, h * 0.9, u * 24, '255,206,110', 0.12 * (1 - down))
    shade(ctx, g, 0.62, '14,12,16')
    // The sun itself is never dimmed
    ctx.save()
    ctx.beginPath(); ctx.rect(0, 0, w, horizon - u * 2.5); ctx.clip()
    ctx.fillStyle = '#fffbe6'
    dot(ctx, sunX, y, u * 5.4)
    ctx.restore()
  }
}

function butterfly(ctx, x, y, size, flap, angle) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  const open = 0.3 + 0.7 * Math.abs(flap)
  for (const dir of [-1, 1]) {
    ctx.save()
    ctx.scale(dir * open * size, size)
    const wing = (s) => {
      ctx.beginPath()
      ctx.moveTo(0.04, -0.05)
      ctx.bezierCurveTo(0.25 * s, -0.95 * s, 1.15 * s, -0.95 * s, 1.0 * s, -0.42 * s)
      ctx.bezierCurveTo(0.94 * s, -0.12 * s, 0.6 * s, -0.02, 0.32 * s, 0.02)
      ctx.bezierCurveTo(0.9 * s, 0.1 * s, 0.85 * s, 0.72 * s, 0.48 * s, 0.74 * s)
      ctx.bezierCurveTo(0.22 * s, 0.72 * s, 0.08, 0.3 * s, 0.04, 0.1)
      ctx.fill()
    }
    ctx.fillStyle = '#1d0f08'
    wing(1)
    ctx.fillStyle = '#ff9a2e'
    wing(0.84)
    ctx.strokeStyle = '#1d0f08'
    ctx.lineWidth = 0.045
    ctx.beginPath()
    for (const [a, b] of [[0.85, -0.62], [0.62, -0.75], [0.8, -0.25], [0.68, 0.4], [0.45, 0.62]]) { ctx.moveTo(0.06, 0); ctx.lineTo(a, b) }
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle = '#140a06'
  ctx.beginPath(); ctx.ellipse(0, 0, size * 0.07, size * 0.42, 0, 0, TAU); ctx.fill()
  ctx.restore()
}

/** 7. A dark garden, until a butterfly brings the light and the flowers open around it. */
function garden(g) {
  const { w, h, u, podium, tall } = g
  const top = h * (tall ? 0.76 : 0.5)
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#05080a'], [top / h, '#0f1a12'], [1, '#050a05'])
    glow(ctx, w * 0.62, 0, h * 0.8, '110,150,120', 0.16)
  })
  const rows = [
    grass(g, (x) => top + Math.sin(x / 130) * u, w / 3.6, u * 7, ['#12210f', '#1b2f15', '#0c170b'], 2),
    grass(g, () => top + u * 14, w / 3.6, u * 12, ['#1a2e13', '#25401a', '#0e1c0b'], 60),
    grass(g, () => h * 0.93, w / 4.4, u * 17, ['#132409', '#22391a', '#091206'], 130),
  ]
  const petals = ['255,190,214', '255,226,150', '196,186,255', '255,255,255']
  const flowers = many(tall ? 16 : 30, (i) => ({ x: w * (tall ? rnd(i + 2) : mix(0.42, 1, rnd(i + 2))), y: mix(top + u * 6, h * 0.93, rnd(i + 21)), r: u * (1 + 1.2 * rnd(i + 21)), hue: petals[i % 4], p: i }))
  const path = (t, o) => [
    w * (tall ? 0.5 + 0.4 * Math.sin(t * 0.33 + o) : 0.73 + 0.22 * Math.sin(t * 0.33 + o)),
    top + u * (tall ? 4 : 2) + Math.sin(t * 0.52 + o * 2) * u * (tall ? 7 : 20) + Math.sin(t * 2.6 + o) * u * 1.4,
  ]
  return (ctx, t) => {
    const c = (t + 1) % 40
    const here = smooth(3, 10, c) * (1 - smooth(34, 40, c))
    back(ctx)
    const flies = [0, 2.4].map((o) => { const [x, y] = path(t, o); return { o, x: x + (1 - here) * w * 0.6, y: y - (1 - here) * u * 18 } })
    const lit = flies[0]
    rows[0](ctx, t)
    rows[1](ctx, t)
    glow(ctx, lit.x, lit.y + u * 6, u * 50, '255,196,96', 0.42 * here)
    for (const f of flowers) {
      const near = Math.exp(-(((f.x - lit.x) / (u * 34)) ** 2 + ((f.y - lit.y) / (u * 40)) ** 2))
      const open = here * (0.3 + 0.7 * near)
      const sway = Math.sin(t * 1.1 + f.x / 130) * u * 0.8
      ctx.strokeStyle = '#1f3616'
      ctx.lineWidth = Math.max(1, u * 0.22)
      ctx.beginPath(); ctx.moveTo(f.x, f.y + u * 7); ctx.quadraticCurveTo(f.x, f.y + u * 3, f.x + sway, f.y); ctx.stroke()
      glow(ctx, f.x + sway, f.y, f.r * 4, f.hue, 0.35 * open)
      ctx.fillStyle = `rgba(${f.hue},${0.12 + 0.85 * open})`
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + f.p
        const d = f.r * (0.25 + 0.6 * open)
        dot(ctx, f.x + sway + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.8, f.r * (0.3 + 0.3 * open))
      }
      ctx.fillStyle = `rgba(255,196,60,${0.2 + 0.8 * open})`
      dot(ctx, f.x + sway, f.y, f.r * 0.32)
    }
    rows[2](ctx, t)
    for (let i = 0; i < 22; i++) {
      const [x, y] = path(t - i * 0.09, 0)
      ctx.fillStyle = `rgba(255,216,130,${here * (1 - i / 22) * 0.6})`
      dot(ctx, x + (1 - here) * w * 0.6 + Math.sin(i * 9) * u, y - (1 - here) * u * 18 + Math.cos(i * 7) * u + i * 0.8, 1.6 * (1 - i / 26))
    }
    land(ctx, g, foot(g, 0.09), '#060c05')
    // The dark crawls back in from the edges whenever the light is away
    const dark = ctx.createRadialGradient(podium, h * 0.6, h * mix(0.1, 0.6, here), podium, h * 0.6, h * mix(0.8, 1.6, here))
    dark.addColorStop(0, 'rgba(2,3,5,0)'); dark.addColorStop(1, 'rgba(2,3,5,0.86)')
    ctx.fillStyle = dark
    ctx.fillRect(0, 0, w, h)
    flies.forEach(({ o, x, y }, i) => {
      glow(ctx, x, y, u * 11, '255,190,90', (i ? 0.35 : 0.75) * here)
      butterfly(ctx, x, y, u * (i ? 2.6 : 4), Math.sin(t * 7 + o), 0.35 * Math.sin(t * 0.7 + o))
    })
    shade(ctx, g, 0.5, '2,5,4')
  }
}

/** 8. Grey giants over a sleeping town: lightning inside them, then rain. */
function storm(g) {
  const { w, h, u, tall } = g
  const horizon = h * (tall ? 0.72 : 0.64)
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#02040a'], [0.35, '#06131a'], [horizon / h, '#17403f'], [horizon / h + 0.01, '#04090d'], [1, '#050d10'])
    glow(ctx, w, horizon, h * 0.7, '60,190,160', 0.24)
  })
  // Each giant is a heap of soft puffs, painted once and then only moved
  const giants = many(5, (n) => {
    const cw = u * (tall ? 50 : 74)
    const ch = u * 34
    const paint = layer({ w: cw, h: ch, dpr: Math.min(1, g.dpr) }, (ctx) => {
      for (let i = 0; i < 90; i++) {
        const a = rnd(n * 100 + i) * 2 - 1
        const lift = rnd(n * 100 + i + 0.4) * (1 - a * a)
        const v = Math.round(mix(24, 66, lift))
        glow(ctx, cw * (0.5 + a * 0.36), ch * (0.7 - lift * 0.42), u * (4 + 5 * rnd(i + n)), `${v},${v + 9},${v + 14}`, 0.62)
      }
    })
    return { paint, cw, ch, x: (n / 5) * 1.3 + rnd(n) * 0.1, y: h * (tall ? 0.03 : 0.05) + (n % 3) * u * 7, speed: 0.004 + 0.003 * rnd(n + 9) }
  })
  const lamps = many(tall ? 9 : 17, (i) => ({ x: w * rnd(i + 14), y: mix(horizon + u * 5, h * 0.95, rnd(i + 33) ** 1.3), p: i })).sort((a, b) => a.y - b.y)
  const town = layer(g, (ctx) => {
    for (let i = 0; i < w / 9; i++) {
      ctx.fillStyle = ['rgba(255,170,90,0.8)', 'rgba(210,255,220,0.8)', 'rgba(255,230,160,0.8)'][i % 3]
      dot(ctx, rnd(i + 300) * w, horizon + rnd(i + 301.3) * u * 1.2, 0.6 + rnd(i + 302.6))
    }
    for (let i = 0; i < 16; i++) { ctx.fillStyle = `rgba(${5 + i % 5 * 2},${14 + i % 4 * 3},${17 + i % 4 * 3},0.9)`; ctx.fillRect(rnd(i + 60) * w, horizon + u * (4 + 16 * rnd(i + 70)), u * (8 + 10 * rnd(i + 80)), u * (2 + 3 * rnd(i + 90))) }
    for (const l of lamps) {
      const height = u * mix(5, 15, (l.y - horizon) / (h - horizon))
      glow(ctx, l.x, l.y, height * 1.1, '170,210,90', 0.2)
      lamp(ctx, l.x, l.y, height, -height * 0.14, '#33463f', '226,240,120', 0.95)
    }
  })
  const drops = many(tall ? 150 : 320, (i) => ({ x: rnd(i), y: rnd(i + 0.31), near: 0.35 + 0.65 * rnd(i + 0.62) }))
  return (ctx, t) => {
    const c = (t + 2) % 38
    const rain = smooth(5, 12, c) * (1 - smooth(28, 36, c))
    back(ctx)
    // Two slow, soft pulses of light inside the cloud each time, never a flicker
    const pulse = (at) => Math.exp(-(((c % 9.5) - at) ** 2) / 0.5)
    const bolt = pulse(3) + 0.6 * pulse(5.2)
    const bx = w * (tall ? 0.7 : 0.76)
    const by = h * (tall ? 0.12 : 0.25)
    glow(ctx, bx, by, u * 44, '255,92,42', 0.18 + 0.75 * bolt)
    for (const n of giants) {
      const x = (((n.x + t * n.speed) % 1.4) + 1.4) % 1.4 - 0.3
      ctx.save()
      ctx.translate(x * w, n.y)
      n.paint(ctx)
      ctx.restore()
    }
    glow(ctx, bx, by - u * 4, u * 20, '255,150,86', 0.42 * bolt)
    town(ctx)
    // Wet ground holds the lamps
    for (const l of lamps) {
      ctx.fillStyle = `rgba(220,236,130,${0.17 * rain})`
      for (let i = 0; i < 5; i++) { const wide = u * (1.5 - i * 0.2) * (0.7 + 0.3 * Math.sin(t * 3 + i * 2 + l.p)); ctx.fillRect(l.x - wide, l.y + u * (0.5 + i * 0.9), wide * 2, 1.3) }
    }
    land(ctx, g, foot(g, 0.11), '#04090b')
    ctx.strokeStyle = 'rgba(178,214,220,0.34)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (const d of drops) {
      if (d.near * 0.98 > rain + 0.3 || rain < 0.03) continue
      const y = ((d.y + t * (0.9 + 0.7 * d.near)) % 1.1) * h
      const x = (((d.x - (y / h) * 0.05) % 1) + 1) % 1 * w
      const len = u * 3.6 * d.near * Math.min(1, rain + 0.3)
      ctx.moveTo(x, y); ctx.lineTo(x - len * 0.09, y + len)
    }
    ctx.stroke()
    for (let i = 0; i < 26; i++) {
      const life = t * 1.1 + rnd(i)
      const k = life % 1
      const n = i + Math.floor(life) * 31
      ctx.strokeStyle = `rgba(190,226,222,${0.4 * rain * (1 - k)})`
      ctx.beginPath(); ctx.ellipse(rnd(n) * w, mix(h * 0.8, h * 0.99, rnd(n + 0.5)), u * 2.4 * k, u * 0.7 * k, 0, 0, TAU); ctx.stroke()
    }
    shade(ctx, g, 0.42)
  }
}

/** 9. A still, grey lake. Footsteps of light cross the water, and someone follows them with their eyes. */
function lake(g) {
  const { w, h, u, right, tall } = g
  const horizon = h * (tall ? 0.7 : 0.54)
  const deck = h * (tall ? 0.86 : 0.84)
  const px = tall ? right - u * 1 : w * 0.915
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#54565b'], [horizon / h, '#2f3135'], [horizon / h + 0.002, '#3a3c41'], [1, '#17181b'])
    ctx.globalAlpha = 0.6
    land(ctx, { w, h: horizon }, (x) => horizon - u * (1.6 + 1.2 * Math.sin(x / 61) * Math.sin(x / 143) + rnd(Math.floor(x / 24)) * 0.8), '#222427')
    ctx.globalAlpha = 1
  })
  const stand = { hair: '#0a0a0c', top: '#a5a7ac', legs: '#15161a' }
  const size = u * (tall ? 13 : 19)
  const steps = many(13, (i) => { const d = i / 12; return { x: mix(px - u * 9, tall ? w * 0.2 : w * 0.56, d ** 0.8) + Math.sin(d * 5) * u * 5, y: mix(deck + u * 2, horizon + u * 2, d ** 0.75), r: u * mix(2.1, 0.35, d ** 0.7) } })
  const birds = many(6, (i) => ({ x: i * 0.022 + rnd(i) * 0.01, y: Math.abs(i - 2) * 0.014, p: i }))
  return (ctx, t) => {
    back(ctx)
    glow(ctx, tall ? w * 0.3 : w * 0.56, horizon, u * 50, '214,220,232', 0.17 + 0.05 * Math.sin(t * 0.4))
    // Borrowed skies: slow bands of cloud above, and the same ones below
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i) + t * 0.006 * (1 + rnd(i + 0.2))) % 1.5 - 0.25) * w
      const y = u * (8 + i * 6.5)
      for (const [cy, a] of [[horizon - y, 0.1], [horizon + y * 0.7, 0.06]]) {
        ctx.save(); ctx.translate(x, cy); ctx.scale(1, 0.13); glow(ctx, 0, 0, u * 40, '226,230,238', a); ctx.restore()
      }
    }
    for (let i = 0; i < 26; i++) {
      const d = i / 26
      const y = horizon + (h - horizon) * d ** 1.4 + 3
      const x = ((rnd(i) + t * 0.008 * (0.4 + d)) % 1.2 - 0.1) * w
      ctx.fillStyle = `rgba(220,225,235,${0.05 + 0.05 * Math.sin(t * 0.7 + i)})`
      ctx.fillRect(x, y, u * (10 + 26 * d), 1 + d)
    }
    const c = t % 24
    const fade = 1 - smooth(19, 23.5, c)
    steps.forEach((s, i) => {
      const age = c - 1.5 - i * 0.95
      if (age <= 0) return
      const on = smooth(0, 0.8, age) * fade
      const ring = (age * 0.32) % 1
      ctx.strokeStyle = `rgba(240,240,246,${0.4 * on * (1 - ring)})`
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * (1 + 2.6 * ring), s.r * 0.3 * (1 + 2.6 * ring), 0, 0, TAU); ctx.stroke()
      glow(ctx, s.x, s.y, s.r * 3, '255,236,200', 0.5 * on)
      ctx.fillStyle = `rgba(255,246,226,${0.85 * on})`
      ctx.beginPath(); ctx.ellipse(s.x + (i % 2 ? s.r * 0.5 : -s.r * 0.5), s.y, s.r * 0.7, s.r * 0.22, 0, 0, TAU); ctx.fill()
    })
    const flight = (t * 0.012) % 1.3 - 0.15
    ctx.strokeStyle = 'rgba(18,19,22,0.85)'
    ctx.lineWidth = Math.max(1, u * 0.22)
    ctx.beginPath()
    for (const b of birds) {
      const [x, y] = [(flight + b.x) * w, h * (0.17 + b.y) + Math.sin(t * 0.5 + b.p) * 3]
      const beat = Math.sin(t * 5 + b.p) * u * 0.6
      ctx.moveTo(x - u * 1.3, y - beat); ctx.quadraticCurveTo(x - u * 0.4, y - u * 0.4, x, y); ctx.quadraticCurveTo(x + u * 0.4, y - u * 0.4, x + u * 1.3, y - beat)
    }
    ctx.stroke()
    // The pier, its reflection, and the one who stands there
    const near = px - u * 4
    ctx.save()
    ctx.translate(Math.sin(t * 0.9) * 1.2, deck * 2 + u * 9)
    ctx.scale(1, -1)
    ctx.globalAlpha = 0.32
    person(ctx, px, deck, size, stand)
    ctx.restore()
    ctx.fillStyle = '#0b0c0e'
    ctx.beginPath(); ctx.moveTo(near, deck); ctx.lineTo(w, deck - u * 0.8); ctx.lineTo(w, deck + u * 10); ctx.lineTo(near, deck + u * 6.5); ctx.fill()
    ctx.fillStyle = '#25272b'
    ctx.fillRect(near, deck, w - near, Math.max(1, u * 0.25))
    person(ctx, px, deck + 1, size, stand)
    land(ctx, g, foot(g, 0.1), '#0c0d0f')
    shade(ctx, g, 0.36, '12,13,16')
  }
}

/** 10. A pink evening after rain, and a road full of mirrors. */
function pink(g) {
  const { w, h, u, podium, tall } = g
  const road = h * (tall ? 0.86 : 0.87)
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#dd6296'], [0.35, '#ef7ca0'], [0.62, '#f98f94'], [road / h, '#ff9272'], [1, '#ff9272'])
  })
  const puffs = many(9, (i) => ({ x: rnd(i + 2), y: h * (0.1 + 0.62 * rnd(i + 12)), r: u * (22 + 22 * rnd(i + 22)), hue: i % 3 ? '255,206,196' : '214,92,150', speed: 0.003 + 0.004 * rnd(i + 32) }))
  const windows = []
  const city = layer(g, (ctx) => {
    const block = (x, wide, high, color) => {
      ctx.fillStyle = color
      ctx.fillRect(x, road - high, wide, high)
      for (let a = 0; a < Math.floor(wide / (u * 2.4)); a++) for (let b = 0; b < Math.floor(high / (u * 3.4)); b++) {
        if (rnd(x + a * 7 + b * 31) > 0.72) windows.push({ x: x + u * (0.9 + a * 2.4), y: road - high + u * (1.3 + b * 3.4), p: a * 3 + b })
      }
    }
    const from = tall ? w * 0.6 : w * 0.6
    const k = tall ? 0.42 : 1
    block(from, u * 12 * k, u * 29 * k, '#8b4272')
    block(from + u * 12 * k, u * 24 * k, u * 23 * k, '#97497a')
    block(from + u * 36 * k, u * 13 * k, u * 26 * k, '#8b4272')
    block(from + u * 49 * k, u * 40, u * 24 * k, '#7f3b69')
    ctx.fillStyle = '#8b4272'
    ctx.beginPath(); ctx.ellipse(from + u * 23 * k, road - u * 23 * k, u * 3 * k, u * 3.6 * k, 0, Math.PI, TAU); ctx.fill()
    // Trees along the kerb
    for (let i = 0; i < w / 14; i++) {
      const x = rnd(i + 200) * w
      const r = u * (1.4 + 2.4 * rnd(i + 210)) * (x > w * 0.5 ? 1.25 : 0.55)
      ctx.fillStyle = i % 2 ? '#3a1a35' : '#4b2140'
      dot(ctx, x, road - r * 0.55, r)
    }
    ctx.fillStyle = '#2c1329'
    ctx.fillRect(0, road - u * 0.9, w, u * 1.1)
    lamp(ctx, w * (tall ? 0.95 : 0.965), road, h * (tall ? 0.24 : 0.68), -u * (tall ? 7 : 12), '#24101f')
    lamp(ctx, w * (tall ? 0.09 : 0.575), road, u * (tall ? 14 : 27), -u * 4, '#4a2042')
  })
  // Drawn on a sheet of its own first: the road then mirrors that, not the canvas it is painting on
  const sheet = document.createElement('canvas')
  sheet.width = Math.round(w * g.dpr)
  sheet.height = Math.round(h * g.dpr)
  const up = sheet.getContext('2d')
  up.scale(g.dpr, g.dpr)
  const evening = (ctx, t) => {
    back(ctx)
    for (const p of puffs) {
      const x = ((p.x + t * p.speed) % 1.4 - 0.2) * w
      ctx.save(); ctx.translate(x, p.y); ctx.scale(1, 0.3); glow(ctx, 0, 0, p.r, p.hue, 0.6); ctx.restore()
    }
    const k = 0.5 + 0.5 * Math.sin(t * 0.18)
    glow(ctx, w * 0.5, road, u * 70, '255,214,120', 0.2 + 0.22 * k)
    city(ctx)
    for (const o of windows) {
      ctx.fillStyle = `rgba(226,244,255,${0.55 + 0.4 * Math.sin(t * 0.4 + o.p * 2.3)})`
      ctx.fillRect(o.x, o.y, Math.max(1, u * (tall ? 0.35 : 0.6)), Math.max(1.3, u * (tall ? 0.5 : 1)))
    }
  }
  return (ctx, t) => {
    evening(up, t)
    ctx.drawImage(sheet, 0, 0, w, h)
    // The wet road: the same evening upside down, in moving slices
    const s = g.dpr
    const depth = h - road
    const slices = 34
    for (let i = 0; i < slices; i++) {
      const y = (i / slices) * depth
      const from = road - ((y + depth / slices) * 2.7)
      const slip = Math.sin(t * 1.5 + i * 0.9) * (0.6 + i * 0.16) + Math.sin(t * 0.7 + i * 0.37) * 2
      ctx.drawImage(sheet, 0, Math.max(0, from * s), sheet.width, (depth / slices) * 2.7 * s, slip - 6, road + y, w + 12, depth / slices + 1)
    }
    const wet = ctx.createLinearGradient(0, road, 0, h)
    wet.addColorStop(0, 'rgba(60,14,48,0.5)'); wet.addColorStop(1, 'rgba(120,30,70,0.25)')
    ctx.fillStyle = wet
    ctx.fillRect(0, road, w, depth)
    for (let i = 0; i < 26; i++) {
      const life = t * 0.45 + rnd(i)
      const q = life % 1
      const n = i + Math.floor(life) * 41
      const [x, y] = [rnd(n) * w, road + depth * (0.12 + 0.85 * rnd(n + 0.5))]
      ctx.strokeStyle = `rgba(255,226,190,${0.65 * (1 - q)})`
      ctx.lineWidth = 1.1
      ctx.beginPath(); ctx.ellipse(x, y, u * 4 * q, u * 0.9 * q, 0, 0, TAU); ctx.stroke()
      glow(ctx, x, y, u * 1.8, '255,190,90', 0.8 * (1 - q) ** 2)
    }
    glow(ctx, podium, h * 0.96, u * 16, '60,12,46', 0.55)
    shade(ctx, g, 0.62, '62,10,46')
  }
}

/** A fern frond: a curved spine with leaflets that shrink to its tip. Painted once, then only turned about its root. */
function frond({ dpr }, x, y, len, angle, curl, color) {
  const pair = 34
  const step = len / pair
  let [px, py, a] = [0, 0, angle]
  const at = many(pair, () => { px += Math.cos(a) * step; py += Math.sin(a) * step; a += curl / pair; return [px, py, a] })
  const pad = len * 0.23
  const [left, top] = [0, 1].map((i) => Math.min(0, ...at.map((p) => p[i])) - pad)
  const [right, bottom] = [0, 1].map((i) => Math.max(0, ...at.map((p) => p[i])) + pad)
  const paint = layer({ w: right - left, h: bottom - top, dpr }, (ctx) => {
    ctx.translate(-left, -top)
    ctx.strokeStyle = color
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(1, len / 150)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    for (const [qx, qy] of at) ctx.lineTo(qx, qy)
    ctx.stroke()
    ctx.lineWidth = step * 0.62
    ctx.beginPath()
    at.forEach(([qx, qy, qa], i) => {
      const l = len * 0.2 * Math.sin(Math.PI * (0.12 + (0.86 * i) / pair)) ** 0.8
      for (const d of [-1, 1]) { ctx.moveTo(qx, qy); ctx.lineTo(qx + Math.cos(qa + d * 1.25) * l, qy + Math.sin(qa + d * 1.25) * l) }
    })
    ctx.stroke()
  })
  return (ctx, turn) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(turn)
    ctx.translate(left, top)
    paint(ctx)
    ctx.restore()
  }
}

/** 11. The moon turns blue, then red, behind the ferns, while a small gold light plays below. */
function fairy(g) {
  const { w, h, u, podium, left, right, tall } = g
  const [mx, my, r] = tall ? [w * 0.86, h * 0.83, u * 4] : [podium, h * 0.27, u * 7]
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#080820'], [0.6, '#14123a'], [1, '#0b0a1c'])
    for (let i = 0; i < 40; i++) glow(ctx, rnd(i) * w, h * (0.75 - rnd(i) * 0.5 + 0.2 * rnd(i + 0.5)), u * (10 + 22 * rnd(i + 0.7)), i % 2 ? '70,80,200' : '130,60,170', 0.07)
  })
  const fronds = [
    frond(g, w * 1.02, -u * 4, u * (tall ? 44 : 60), 2.25, -0.75, '#2f4a14'),
    frond(g, w * (tall ? 0.5 : 0.56), -u * 6, u * (tall ? 30 : 48), 0.95, 0.75, '#4b6c18'),
    frond(g, w * 0.8, -u * 10, u * (tall ? 28 : 40), 0.35, 0.7, '#6d8c1f'),
    frond(g, -u * 6, h * 0.98, u * 50, -0.9, 0.9, '#22380f'),
    frond(g, w * 1.04, h * 1.02, u * (tall ? 30 : 46), -2.2, -0.8, '#3a5815'),
    frond(g, w * (tall ? -0.05 : 0.5), h * 1.04, u * (tall ? 30 : 38), -1.2, 0.9, '#31500f'),
  ]
  const near = makeStars(g, 90, 1, 500)
  const far = makeStars(g, 220, 1, 900)
  const tints = [[235, 232, 255], [110, 165, 255], [255, 84, 74], [235, 232, 255]]
  const path = (t) => [
    tall ? w * (0.5 + 0.42 * Math.sin(t * 0.41)) : mix(left, right, 0.5 + 0.5 * Math.sin(t * 0.41)),
    h * (tall ? 0.85 : 0.6) + Math.sin(t * 0.93) * h * (tall ? 0.04 : 0.13) + Math.sin(t * 2.2) * u * 1.6,
  ]
  const drift = (ctx, stars, by, t) => { ctx.save(); const s = (t * by) % w; ctx.translate(-s, 0); drawStars(ctx, stars, t); ctx.translate(w, 0); drawStars(ctx, stars, t); ctx.restore() }
  return (ctx, t) => {
    back(ctx)
    drift(ctx, far, 3, t)
    drift(ctx, near, 8, t)
    const k = ((t + 3) % 30) / 10
    const i = Math.floor(k)
    const tint = blend(tints[i], tints[i + 1], smooth(0.25, 0.85, k - i))
    glow(ctx, mx, my, r * 7, tint.join(','), 0.55)
    ctx.fillStyle = rgb(tint)
    dot(ctx, mx, my, r)
    glow(ctx, mx - r * 0.2, my - r * 0.2, r * 1.1, '255,255,255', 0.75)
    ctx.fillStyle = `rgba(${blend(tint, [40, 30, 80], 0.5).join(',')},0.2)`
    for (const [a, b, c] of [[0.3, 0.2, 0.26], [-0.35, 0.35, 0.18], [0.1, -0.45, 0.2], [-0.4, -0.25, 0.13]]) dot(ctx, mx + a * r, my + b * r, c * r)
    fronds.forEach((f, p) => f(ctx, 0.045 * Math.sin(t * 0.6 + p)))
    land(ctx, g, foot(g, 0.12), '#07081a')
    // Every step leaves a trace
    for (let j = 60; j > 0; j--) {
      const [x, y] = path(t - j * 0.07)
      const a = 1 - j / 60
      ctx.fillStyle = `rgba(255,206,92,${a * 0.75 * (0.6 + 0.4 * Math.sin(t * 5 + j * 2))})`
      dot(ctx, x + Math.sin(j * 5.3) * u * 0.8, y + Math.cos(j * 3.1) * u * 0.8 + (1 - a) * u * 3, 0.5 + 1.6 * a)
    }
    const [x, y] = path(t)
    glow(ctx, x, y, u * 16, '255,206,96', 0.6)
    const beat = 0.55 + 0.45 * Math.abs(Math.sin(t * 9))
    ctx.fillStyle = 'rgba(255,244,206,0.7)'
    for (const d of [-1, 1]) for (const [a, l] of [[-0.6, 2.6], [0.5, 1.8]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(d * beat, 1); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(u * l * 0.55, 0, u * l * 0.55, u * 0.62, 0, 0, TAU); ctx.fill(); ctx.restore()
    }
    ctx.fillStyle = '#fffbe8'
    dot(ctx, x, y, u * 0.6)
    shade(ctx, g, 0.42, '6,6,22')
  }
}

/** 12. A star falls through the clouds; its silver thread curves into someone made of mist and light. */
function starfall(g) {
  const { w, h, u, podium, right, tall } = g
  const back = layer(g, (ctx) => {
    sky(ctx, g, [0, '#050a1f'], [0.5, '#10224c'], [1, '#1b2c56'])
    glow(ctx, podium, h * 0.3, h * 0.7, '90,120,220', 0.16)
  })
  const stars = makeStars(g, 280, 0.9, 40)
  const clouds = many(tall ? 8 : 12, (i) => ({ x: rnd(i + 3), y: h * mix(0.5, 0.86, rnd(i + 13)), r: u * (24 + 24 * rnd(i + 23)), speed: 0.003 + 0.004 * rnd(i + 33) }))
  // The apparition, in units of its own height, seen from the front with its head a little bowed
  const S = u * (tall ? 18 : 42)
  const [cx, cy] = tall ? [w * 0.165, h * 0.795] : [podium, h * 0.09]
  const P = ([x, y]) => [cx + x * S, cy + y * S]
  const curve = (a, b, c, d) => (k) => { const m = 1 - k; return [0, 1].map((i) => m ** 3 * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * c[i] + k ** 3 * d[i]) }
  // Veil down the left, over the crown and down the right; the face; the shoulders
  const strands = [
    [curve([-0.5, 1], [-0.34, 0.75], [-0.33, 0.1], [0, 0.06]), curve([0, 0.06], [0.33, 0.1], [0.34, 0.75], [0.5, 1])],
    [curve([-0.36, 1], [-0.2, 0.72], [-0.27, 0.17], [0, 0.13]), curve([0, 0.13], [0.27, 0.17], [0.2, 0.72], [0.36, 1])],
    [curve([-0.145, 0.27], [-0.155, 0.45], [-0.06, 0.53], [0, 0.54]), curve([0, 0.54], [0.06, 0.53], [0.155, 0.45], [0.145, 0.27])],
    [curve([-0.055, 0.52], [-0.05, 0.66], [-0.2, 0.68], [-0.27, 0.78]), curve([0.27, 0.78], [0.2, 0.68], [0.05, 0.66], [0.055, 0.52])],
  ]
  const motes = many(130, (i) => { const s = strands[i % 3][i % 2]; const [x, y] = s(rnd(i + 0.2)); return { x: x + (rnd(i + 0.4) - 0.5) * 0.07, y: y + (rnd(i + 0.6) - 0.5) * 0.07, p: i } })
  const start = tall ? [w * 1.05, h * 0.1] : [w * 1.02, -h * 0.05]
  const end = P([0.5, 1])
  const fall = (k) => [mix(start[0], end[0], k), mix(start[1], end[1], k ** 1.25) + Math.sin(k * 9) * u * 0.5]
  return (ctx, t) => {
    const c = (t + 0.5) % 36
    const drop = smooth(1.5, 6.5, c)
    const form = smooth(6.5, 15, c)
    const eyes = smooth(15, 18, c)
    const gone = 1 - smooth(30, 35, c)
    back(ctx)
    drawStars(ctx, stars, t)
    const soft = 0.85 + 0.15 * Math.sin(t * 0.9)
    if (form > 0) {
      const [gx, gy] = P([0, 0.5])
      glow(ctx, gx, gy, S * 0.95, '150,180,255', 0.34 * form * gone * soft)
      glow(ctx, ...P([0, 0.36]), S * 0.3, '226,234,255', 0.3 * form * gone)
    }
    // The silver thread
    if (drop > 0) {
      ctx.lineWidth = Math.max(1, u * 0.22)
      ctx.strokeStyle = `rgba(222,234,255,${0.75 * gone * (1 - 0.65 * form)})`
      ctx.beginPath()
      for (let i = 0; i <= 50; i++) ctx.lineTo(...fall((i / 50) * drop))
      ctx.stroke()
      if (drop < 1) {
        const [x, y] = fall(drop)
        glow(ctx, x, y, u * 13, '210,226,255', 0.9)
        ctx.fillStyle = '#fff'
        dot(ctx, x, y, u * 0.75)
      }
    }
    ctx.lineCap = 'round'
    strands.forEach((pair, n) => {
      const on = smooth(n * 0.17, 0.5 + n * 0.17, form)
      if (on <= 0) return
      pair.forEach((s, side) => {
        const line = () => {
          ctx.beginPath()
          for (let i = 0; i <= 28; i++) {
            const k = (i / 28) * on
            const [x, y] = s(side ? 1 - k : k)
            ctx.lineTo(...P([x + Math.sin(t * 0.8 + y * 6 + n) * 0.012 * y, y]))
          }
          ctx.stroke()
        }
        ctx.strokeStyle = `rgba(150,185,255,${0.16 * gone})`
        ctx.lineWidth = u * 1.6
        line()
        ctx.strokeStyle = `rgba(232,240,255,${(n === 3 ? 0.45 : 0.8) * gone * soft})`
        ctx.lineWidth = Math.max(1, u * 0.24)
        line()
      })
    })
    for (const m of motes) {
      const a = form * gone * (0.3 + 0.5 * Math.sin(t * 1.3 + m.p))
      if (a <= 0) continue
      ctx.fillStyle = `rgba(235,242,255,${a})`
      dot(ctx, ...P([m.x + Math.sin(t * 0.5 + m.p) * 0.015, m.y + (1 - form) * 0.2 - Math.sin(t * 0.3 + m.p) * 0.02]), u * 0.2 + 0.4)
    }
    if (eyes > 0) {
      // Lids that open a little, and close again
      const open = eyes * (1 - 0.9 * Math.exp(-(((c - 23) / 0.5) ** 2)))
      for (const d of [-1, 1]) {
        const [x, y] = P([d * 0.062, 0.345])
        const wide = S * 0.034
        glow(ctx, x, y, S * 0.07, '205,222,255', 0.35 * open * gone)
        ctx.strokeStyle = `rgba(245,249,255,${eyes * gone})`
        ctx.lineWidth = Math.max(1, u * 0.24)
        ctx.beginPath(); ctx.moveTo(x - wide, y); ctx.quadraticCurveTo(x, y - wide * 1.1 * open + wide * 0.5 * (1 - open), x + wide, y); ctx.stroke()
        ctx.fillStyle = `rgba(214,228,255,${0.6 * open * gone})`
        ctx.beginPath(); ctx.ellipse(x, y, wide * 0.24, wide * 0.3 * open, 0, 0, TAU); ctx.fill()
      }
      ctx.beginPath()
      ctx.moveTo(...P([-0.026, 0.452])); ctx.quadraticCurveTo(...P([0, 0.468]), ...P([0.026, 0.452]))
      ctx.strokeStyle = `rgba(235,242,255,${0.7 * eyes * gone})`
      ctx.stroke()
    }
    for (const p of clouds) {
      const x = ((p.x + t * p.speed) % 1.4 - 0.2) * w
      ctx.save(); ctx.translate(x, p.y); ctx.scale(1, 0.28); glow(ctx, 0, 0, p.r, '150,172,226', 0.3); ctx.restore()
    }
    // The ledge, and the one who looks up
    const top = h * (tall ? 0.94 : 0.88)
    land(ctx, g, foot(g, 0.1), '#070c1c')
    ctx.fillStyle = '#060a18'
    ctx.beginPath(); ctx.moveTo(right - u * 9, top); ctx.lineTo(w, top - u); ctx.lineTo(w, h); ctx.lineTo(right - u * 3, h); ctx.lineTo(right - u * 6, top + u * 4); ctx.fill()
    const s = u * (tall ? 1.1 : 1.5)
    glow(ctx, right - s, top - s * 4, u * 9, '190,210,255', 0.16 * (drop + form) * gone)
    ctx.strokeStyle = ctx.fillStyle = '#04070f'
    ctx.lineWidth = s * 1.1
    ctx.beginPath()
    ctx.moveTo(right - s * 0.5, top - s * 0.5); ctx.lineTo(right - s * 3.8, top - s * 0.6); ctx.lineTo(right - s * 4.4, top + s * 2.8)
    ctx.moveTo(right + s * 0.2, top - s * 3.6); ctx.lineTo(right + s * 1.9, top - s * 0.4)
    ctx.stroke()
    ctx.lineWidth = s * 2
    ctx.beginPath(); ctx.moveTo(right - s * 0.2, top - s * 1); ctx.lineTo(right, top - s * 3.4); ctx.stroke()
    dot(ctx, right - s * 0.25, top - s * 5.6, s * 1.25)
    shade(ctx, g, 0.36, '5,9,28')
  }
}

/** `still` is the moment shown to people who asked for less motion. */
export const SCENES = {
  dusk: { setup: dusk, still: 18 },
  sea: { setup: sea, still: 7 },
  crescent: { setup: crescent, still: 2 },
  forest: { setup: forest, still: 22 },
  ember: { setup: ember, still: 13 },
  meadow: { setup: meadow, still: 5 },
  garden: { setup: garden, still: 14 },
  storm: { setup: storm, still: 20 },
  lake: { setup: lake, still: 16 },
  pink: { setup: pink, still: 6 },
  fairy: { setup: fairy, still: 9 },
  starfall: { setup: starfall, still: 21 },
}
