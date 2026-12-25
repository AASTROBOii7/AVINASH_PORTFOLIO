// Rock and gold for the underground, the same every time it is drawn.

export const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
export const range = (length, make) => Array.from({ length }, (_, i) => make(i))

/** A lump with flat sides: a pebble, or a nugget. */
export const lump = (x, y, r, seed) => `M${range(8, (i) => {
  const a = (i / 8) * Math.PI * 2 + noise(seed) * 3
  const reach = r * (0.75 + 0.35 * noise(seed + i * 7))
  return `${(x + Math.cos(a) * reach * 1.25).toFixed(1)} ${(y + Math.sin(a) * reach * 0.85).toFixed(1)}`
}).join('L')}Z`
