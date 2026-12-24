import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { SCENES, measure } from '../lib/scenes.js'

/** The moving picture behind a poem, filling the screen. */
export default function PoemScene({ name }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const { setup, still } = SCENES[name]
    let draw = null
    let frame = 0
    let start = null
    let seconds = reduced ? still : 0

    const tick = (now) => {
      start ??= now
      seconds = (now - start) / 1000
      draw?.(ctx, seconds)
      frame = requestAnimationFrame(tick)
    }
    const sizes = new ResizeObserver(() => {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight]
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw = setup(measure(w, h, dpr))
      draw(ctx, seconds)
    })
    sizes.observe(canvas)
    if (!reduced) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
    }
  }, [name, reduced])

  return <div className="lit-scene" aria-hidden="true"><canvas ref={ref} /></div>
}
