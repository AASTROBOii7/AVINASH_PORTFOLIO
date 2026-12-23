import { cubicBezier } from 'framer-motion'

// The fall is a pure function of time, so the figure, its trails and the
// aperture always agree on where he is.

export const OPEN_AT = 3.3 // seconds until the void opens
export const OPEN_FOR = 1.5

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const easeAperture = cubicBezier(0.7, 0, 0.2, 1)
const easeDrop = cubicBezier(0.16, 0.7, 0.3, 1)

export const figureSize = (w, h) => Math.min(h * 0.62, w * 0.86)

export function fallAt(t, w, h) {
  const time = Math.max(t, 0)
  // Perspective divide: distance from the camera grows faster and faster.
  const scale = 1 / (1 + (time / 1.75) ** 2.5)
  return {
    x: w / 2 + Math.sin(time * 1.5 + 0.6) * w * 0.05 * scale,
    y: h * (-0.36 + 0.87 * easeDrop(clamp(time / 3))),
    scale,
    rotate: -20 + 9 * time,
  }
}
