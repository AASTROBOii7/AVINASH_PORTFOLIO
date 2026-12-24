import { cubicBezier } from 'framer-motion'
import { between } from '../../lib/boy.js'

// The fall is a pure function of time, so the figure, its trails and the
// aperture always agree on where he is.

export const OPEN_AT = 3.3 // seconds until the void opens
export const OPEN_FOR = 1.5

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const easeAperture = cubicBezier(0.7, 0, 0.2, 1)
const easeDrop = cubicBezier(0.16, 0.7, 0.3, 1)

export const figureSize = (w, h) => Math.min(h * 0.8, w * 1.1)

export function fallAt(t, w, h) {
  const time = Math.max(t, 0)
  // Perspective divide: distance from the camera grows faster and faster.
  const scale = 1 / (1 + (time / 1.95) ** 2.6)
  return {
    x: w / 2 + Math.sin(time * 1.5 + 0.6) * w * 0.05 * scale,
    y: h * (-0.26 + 0.77 * easeDrop(clamp(time / 3))),
    scale,
    rotate: -106 + 8 * time + 5 * Math.sin(time * 1.9), // on his back, rolling a little
  }
}

// On his back his limbs trail upward, which for him is forward. At first he flails; then he gives in to the fall and reaches up.
const FLAIL = { torso: 12, head: -4, nearShoulder: 104, nearElbow: 30, farShoulder: 82, farElbow: 34, nearHip: 66, nearKnee: 44, farHip: 42, farKnee: 50, hair: 1.35, hairLean: 34 }
const DRIFT = { torso: 20, head: -12, nearShoulder: 92, nearElbow: 6, farShoulder: 66, farElbow: 26, nearHip: 74, nearKnee: 40, farHip: 50, farKnee: 60, hair: 1.5, hairLean: 42 }

export function poseAt(t) {
  const calm = clamp((t - 0.7) / 1.7)
  const pose = between(FLAIL, DRIFT, calm * calm * (3 - 2 * calm))
  const wave = (size, shift, speed = 1) => size * (1 - 0.6 * calm) * Math.sin((7.5 * t - 0.8 * t * Math.abs(t)) * speed + shift)
  pose.nearShoulder += wave(30, 0)
  pose.nearElbow += wave(18, -0.9)
  pose.farShoulder += wave(30, 2.6)
  pose.farElbow += wave(18, 1.7)
  pose.nearHip += wave(20, 1.2, 0.8)
  pose.nearKnee += wave(20, 0.3, 0.8)
  pose.farHip += wave(20, 4.1, 0.8)
  pose.farKnee += wave(20, 3.2, 0.8)
  pose.torso += wave(5, 0.5, 0.8)
  pose.head += wave(6, 2, 0.8)
  pose.hairLean += 7 * Math.sin(t * 19)
  return pose
}
