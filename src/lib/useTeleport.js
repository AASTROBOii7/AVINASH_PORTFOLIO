import { useEffect, useState } from 'react'

export const TRAVEL = '#/travel'
export const SURFACE = '#/literature' // the foot of the travel page

const COVER = 640 // ms until the light covers everything, and the place changes
const SETTLE = 120 // ms for the new place to be painted behind it
const CLEAR = 900 // ms for the light to fade

// Remember that we left from the surface, so the browser's back button returns there and not to the globe
const markSurface = () => { if (window.location.hash === TRAVEL) window.history.replaceState(null, '', SURFACE) }

/** The teleporter's light. `beam.stage` is 'out' while it covers this place, 'in' while it clears from the next. */
export function useTeleport(route) {
  const [beam, setBeam] = useState(null)
  const target = beam?.to
  const stage = beam?.stage
  const there = target === route

  // The light only clears once the next place is really on screen, however long that takes
  useEffect(() => {
    if (!target) return
    if (stage === 'in') {
      const timer = setTimeout(() => setBeam(null), CLEAR)
      return () => clearTimeout(timer)
    }
    if (!there) {
      const timer = setTimeout(() => {
        markSurface()
        window.location.hash = target
      }, COVER)
      return () => clearTimeout(timer)
    }
    let timer
    const frame = requestAnimationFrame(() => { timer = setTimeout(() => setBeam({ to: target, stage: 'in' }), SETTLE) })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [target, stage, there])

  const teleport = (e, to) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return markSurface() // the link does the rest
    e.preventDefault()
    if (!beam) setBeam({ to, stage: 'out' })
  }
  return { stage, teleport }
}
