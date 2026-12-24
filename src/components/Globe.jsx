import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { HOME } from '../data/travel.js'
import { drawGlobe, pinsOnScreen, RADIUS } from '../lib/globe.js'
import { clamp, easeAperture } from './intro/fall.js'

const FLIGHT = 1.3 // seconds to turn to a region

/** A globe to drag around. `still` holds it in its first pose while the ship is still arriving. */
export default function Globe({ regions, still, note, children }) {
  const canvasRef = useRef(null)
  const globe = useRef({ ...HOME, focus: 'world', active: null, hover: null, flight: null, spin: 0, touched: false, sway: 0, names: 0 })
  const reduced = useReducedMotion()
  const [focus, setFocus] = useState('world')
  const [active, setActive] = useState(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const g = globe.current
    let size = 0
    let frame = 0
    let last = null
    let drag = null
    let visible = true

    const view = () => ({ x: size / 2, y: size / 2, r: size * RADIUS * g.zoom, lat: g.lat, lon: g.lon })
    const draw = () => {
      ctx.clearRect(0, 0, size, size)
      drawGlobe(ctx, { ...view(), regions, focus: g.focus, active: g.active, hover: g.hover, names: g.names, size })
    }

    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 50) / 1000
      last = now
      g.names = Math.min(1, g.names + dt * 2.5)
      if (g.flight) {
        const f = g.flight
        f.t = reduced ? 1 : Math.min(1, f.t + dt / FLIGHT)
        const k = easeAperture(f.t)
        g.lat = f.from.lat + (f.to.lat - f.from.lat) * k
        g.lon = f.from.lon + (f.to.lon - f.from.lon) * k
        g.zoom = f.from.zoom * (f.to.zoom / f.from.zoom) ** k
        if (f.t === 1) g.flight = null
      } else if (!drag && Math.abs(g.spin) > 0.5) {
        g.lon += g.spin * dt // keeps turning a little after a flick
        g.spin *= Math.exp(-dt * 3)
      } else if (!still && !g.touched && !reduced) {
        g.sway += dt
        g.lon = HOME.lon + 12 * Math.sin(g.sway * 0.3)
      }
      draw()
      frame = visible ? requestAnimationFrame(tick) : 0
    }

    const pinAt = (e) => {
      const box = canvas.getBoundingClientRect()
      const [x, y] = [e.clientX - box.left, e.clientY - box.top]
      let best = null
      let reach = 14
      for (const p of pinsOnScreen(regions, view())) {
        const d = Math.hypot(p.x - x, p.y - y)
        if (p.depth > 0.05 && d < reach) [best, reach] = [p, d]
      }
      return best
    }
    const down = (e) => {
      if (e.button) return
      drag = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: 0 }
      canvas.setPointerCapture(e.pointerId)
      Object.assign(g, { touched: true, flight: null, spin: 0 })
    }
    const move = (e) => {
      if (!drag) {
        g.hover = e.pointerType === 'mouse' ? pinAt(e)?.place.name ?? null : null
        canvas.style.cursor = g.hover ? 'pointer' : ''
        return
      }
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y]
      const degrees = 180 / (Math.PI * size * RADIUS * g.zoom)
      g.lon -= dx * degrees
      g.lat = clamp(g.lat + dy * degrees, -75, 75)
      g.spin = reduced ? 0 : (-dx * degrees * 1000) / Math.max(8, e.timeStamp - drag.at)
      drag = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: drag.moved + Math.hypot(dx, dy) }
    }
    const up = (e) => {
      if (!drag) return
      const { moved, at } = drag
      drag = null
      if (e.timeStamp - at > 80) g.spin = 0
      if (e.type === 'pointerup' && moved < 6) {
        g.spin = 0
        const hit = pinAt(e)
        if (hit) g.pick(hit.region.id, hit.place.name)
      }
    }
    const leave = () => { g.hover = null }

    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      size = canvas.clientWidth
      canvas.width = canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    })
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !still
      if (visible && !frame) {
        last = null
        frame = requestAnimationFrame(tick)
      }
    })
    sizes.observe(canvas)
    watch.observe(canvas)
    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, pointerleave: leave }
    Object.entries(events).forEach(([name, fn]) => canvas.addEventListener(name, fn))
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      watch.disconnect()
      Object.entries(events).forEach(([name, fn]) => canvas.removeEventListener(name, fn))
    }
  }, [regions, still, reduced])

  const turnTo = (id, name = null) => {
    const g = globe.current
    const look = regions.find((r) => r.id === id)?.look ?? HOME
    const lon = look.lon + 360 * Math.round((g.lon - look.lon) / 360) // the short way round
    Object.assign(g, {
      focus: id, active: name, touched: true, spin: 0,
      flight: { t: 0, from: { lat: g.lat, lon: g.lon, zoom: g.zoom }, to: { ...look, lon } },
    })
    setFocus(id)
    setActive(name)
  }
  useEffect(() => { globe.current.pick = turnTo })

  const pickFromList = (id, name) => {
    turnTo(id, name)
    canvasRef.current.scrollIntoView({ block: 'center' })
  }

  return (
    <>
      <div className="globe-stage">
        <div className="globe-copy">
          {children}
          <div className="globe-views" role="group" aria-label="Turn the globe to">
            {[{ id: 'world', name: 'Whole globe' }, ...regions].map(({ id, name }) => (
              <button key={id} type="button" className="demo-button" aria-pressed={focus === id} onClick={() => turnTo(id)}>{name}</button>
            ))}
          </div>
          <p className="globe-hint muted">Drag the globe to turn it, or pick a place.</p>
        </div>
        {/* The list below says the same thing in words. */}
        <canvas ref={canvasRef} className="globe page-planet" aria-hidden="true" />
      </div>

      <section className="travel-note">{note}</section>

      <div className="place-lists">
        {regions.map((region) => (
          <section key={region.id}>
            <h2>{region.name}</h2>
            <p className="muted"><span className="num">{region.places.length}</span> {region.unit}</p>
            <ul>
              {region.places.map(({ name }) => (
                <li key={name}>
                  <button type="button" className="place" aria-pressed={active === name} onClick={() => pickFromList(region.id, name)}>{name}</button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
