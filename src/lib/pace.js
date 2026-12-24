// On a 144 or 165 Hz screen a canvas that repaints on every frame only takes time away from everything else that moves.
const GAP = 13 // ms: at most about 60 pictures a second

/** Says whether this frame should be painted. `gap` is the least time between two that are. */
export const pace = (gap = GAP) => {
  let shown = -Infinity
  return (now) => {
    if (now - shown < gap) return false
    shown = now
    return true
  }
}
