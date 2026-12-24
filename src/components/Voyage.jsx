import { useLayoutEffect, useRef } from 'react'
import { clamp, easeAperture } from './intro/fall.js'
import Planet from './Planet.jsx'
import Ship from './Ship.jsx'

// Seconds
const REACH = 1.25 // the ship gets to the planet, and its page takes over
const END = 2.2 // the planet has settled into that page

const mix = (a, b, k) => a + (b - a) * k
const span = (t, from, to) => clamp((t - from) / (to - from))
const middle = (el) => {
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width }
}

/** Flies the ship from the planets page to `planet`, which then grows into the planet on its own page, or into its surface. */
export default function Voyage({ planet, onDone }) {
  const planetRef = useRef(null)
  const shipRef = useRef(null)
  const flameRef = useRef(null)

  useLayoutEffect(() => {
    const world = planetRef.current
    const ship = shipRef.current
    const from = middle(document.querySelector(`[data-planet='${planet.id}'] .planet`))
    const dock = middle(document.querySelector('.hub-ship'))
    const away = from.x < dock.x - 1 ? -1 : 1 // which way he has to face
    let t = 0
    let last = null
    let landed = false
    let drawn = 0 // the width it is drawn at; every other size is a scale of that, which costs nothing
    let frame = 0

    const draw = () => {
      const go = span(t, 0.1, REACH) ** 2
      const bend = { x: mix(dock.x, from.x, 0.55), y: dock.y } // level at first, then up to the planet
      const curve = (k) => (1 - go) ** 2 * dock[k] + 2 * go * (1 - go) * bend[k] + go * go * from[k]
      const slope = (k) => (1 - go) * (bend[k] - dock[k]) + go * (from[k] - bend[k])
      const tilt = clamp((Math.atan2(slope('y'), Math.abs(slope('x')) + 1) * 180) / Math.PI, -40, 40) * span(t, 0.1, 0.5)
      const turn = away < 0 ? Math.cos(Math.PI * span(t, 0, 0.3)) : 1
      ship.style.transform = `translate3d(${curve('x')}px, ${curve('y')}px, 0) translate(-50%, -50%) scaleX(${turn}) rotate(${tilt}deg) scale(${mix(1, 0.07, go)})`
      ship.style.opacity = 1 - span(t, REACH - 0.08, REACH)
      const thrust = 0.45 + 0.8 * span(t, 0, 0.3) + Math.sin(t * 70) * 0.06
      flameRef.current.style.transform = `scale(${thrust}, ${0.7 + thrust * 0.3})`

      const page = document.querySelector('.page-planet')
      const k = easeAperture(span(t, REACH, END))
      let to = page ? middle(page) : from
      if (document.querySelector('[data-landing]')) {
        // No planet on that page: we come down on it, until its surface is all there is
        const [w, h] = [window.innerWidth, window.innerHeight]
        to = { x: w / 2, y: h * 0.75, size: Math.max(w, h) * 1.9 }
        world.style.opacity = 1 - span(k, 0.45, 0.95)
      }
      const size = from.size * (to.size / from.size) ** k
      const width = landed && to !== from ? Math.min(to.size, 900) : from.size
      if (Math.abs(width - drawn) > 1) {
        drawn = width
        world.style.width = `${width}px`
      }
      world.style.transform = `translate3d(${mix(from.x, to.x, k) - size / 2}px, ${mix(from.y, to.y, k) - size / 2}px, 0) scale(${size / drawn})`
    }

    const tick = (now) => {
      t += last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      if (!landed && t >= REACH) {
        landed = true
        window.location.hash = planet.href
      }
      draw()
      if (t >= END) onDone()
      else frame = requestAnimationFrame(tick)
    }
    const skip = (e) => { if (e.key === 'Escape') t = Math.max(t, REACH) }

    ship.style.width = `${dock.size}px`
    draw()
    frame = requestAnimationFrame(tick)
    window.addEventListener('keydown', skip)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', skip)
    }
  }, [planet, onDone])

  return (
    <div className="voyage" aria-hidden="true">
      <div ref={planetRef} className="voyage-planet"><Planet id={planet.id} /></div>
      <div ref={shipRef} className="voyage-ship"><Ship flameRef={flameRef} /></div>
    </div>
  )
}
