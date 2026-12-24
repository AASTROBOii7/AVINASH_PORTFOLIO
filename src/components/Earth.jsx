import { useEffect, useRef } from 'react'
import { HOME, REGIONS } from '../data/travel.js'
import { drawGlobe, RADIUS } from '../lib/globe.js'

/** Earth seen from afar, drawn once. */
export default function Earth() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = canvas.clientWidth
      canvas.width = canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawGlobe(ctx, { x: size / 2, y: size / 2, r: size * RADIUS, lat: HOME.lat, lon: HOME.lon, regions: REGIONS, names: 0, size })
    })
    sizes.observe(canvas)
    return () => sizes.disconnect()
  }, [])
  return <canvas ref={ref} />
}
