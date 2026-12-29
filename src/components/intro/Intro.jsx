import { useLayoutEffect, useRef } from 'react'
import { clamp, fallAt, figureSize, OPEN_AT, OPEN_FOR, poseAt } from './fall.js'
import Boy from '../Boy.jsx'
import { jointsOf, poseBoy } from '../../lib/boy.js'
import { drawScene, makeStars } from './scene.js'

export default function Intro({ onOpen, onDone }) {
  const canvasRef = useRef(null)
  const boyRef = useRef(null)
  const skipRef = useRef(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const boy = boyRef.current
    const skipButton = skipRef.current
    const ctx = canvas.getContext('2d')
    const stars = makeStars(window.innerWidth < 700 ? 130 : 240)
    const joints = jointsOf(boy)
    let openAt = OPEN_AT
    let openFor = OPEN_FOR
    let t = 0
    let last = null
    let opening = false
    let frame = 0
    let w = 0
    let h = 0

    const draw = () => {
      drawScene(ctx, { w, h, t, stars, openAt, openFor })
      const { x, y, scale, rotate } = fallAt(t, w, h)
      const half = figureSize(w, h) / 2
      boy.style.transform = `translate3d(${x - half}px, ${y - half}px, 0) rotate(${rotate}deg) scale(${scale})`
      if (t < openAt + 0.35) poseBoy(joints, poseAt(t))
      // The light takes him as the aperture opens.
      const swallowed = clamp((t - openAt) / 0.35)
      boy.style.opacity = 1 - swallowed
      skipButton.style.opacity = clamp((t - 0.5) / 0.5) * (1 - swallowed)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      boy.style.width = boy.style.height = `${figureSize(w, h)}px`
      draw()
    }

    const tick = (now) => {
      // Capped, so a stalled or hidden tab resumes instead of jumping ahead.
      if (last !== null) t += Math.min(now - last, 50) / 1000
      last = now
      if (!opening && t >= openAt) {
        opening = true
        document.documentElement.classList.remove('intro-covering')
        onOpen()
      }
      draw()
      if (t >= openAt + openFor) onDone()
      else frame = requestAnimationFrame(tick)
    }

    // Skipping opens the void right where he is.
    const skip = () => {
      if (opening) return
      openAt = t
      openFor = 0.8
    }
    const onKey = (e) => e.key === 'Escape' && skip()

    resize()
    frame = requestAnimationFrame(tick)
    document.documentElement.classList.add('intro-playing', 'intro-covering')
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKey)
    skipButton.addEventListener('click', skip)
    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('intro-playing', 'intro-covering')
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
      skipButton.removeEventListener('click', skip)
    }
  }, [onOpen, onDone])

  return (
    <div className="intro">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={boyRef} className="boy-layer"><Boy /></div>
      <button ref={skipRef} type="button" className="intro-skip">Skip intro</button>
    </div>
  )
}
