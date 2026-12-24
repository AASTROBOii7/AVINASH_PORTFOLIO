import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
]

// Fingers run thumb to little finger; 1 is extended, 0 is folded over the palm.
const signs = [
  { fingers: [1, 1, 1, 1, 1], turn: 0, wave: true, words: ['Hello', 'नमस्ते', 'வணக்கம்', 'నమస్కారం'] },
  { fingers: [0, 1, 1, 0, 0], turn: 0, words: ['Two', 'दो', 'இரண்டு', 'రెండు'] },
  { fingers: [1, 0, 0, 0, 0], turn: 90, words: ['Good', 'अच्छा', 'நல்லது', 'మంచిది'] },
]

const joints = [
  { base: [-27, 24], out: [-72, -8], folded: [2, 14] },
  { base: [-28, -20], out: [-39, -84], folded: [-27, 3] },
  { base: [-9, -26], out: [-12, -99], folded: [-9, 0] },
  { base: [10, -25], out: [15, -91], folded: [9, 0] },
  { base: [28, -18], out: [41, -68], folded: [27, 3] },
]
// The thumb goes last, so it closes over the folded fingers.
const drawOrder = [1, 2, 3, 4, 0]

const BEAT = 1500
const move = { duration: 0.55, ease: [0.16, 1, 0.3, 1] }

function Hand({ sign, playing }) {
  return (
    <g transform="translate(118 122)">
      <motion.g initial={false} animate={{ rotate: sign.turn }} transition={move} style={{ originX: '0px', originY: '0px', transformBox: 'view-box' }}>
        <g className={sign.wave && playing ? 'sign-wave' : undefined}>
          <path className="sign-arm" d="M-23 40V130M23 40V130" />
          <rect className="sign-palm" x="-38" y="-32" width="76" height="80" rx="24" />
          {drawOrder.map((i) => {
            const { base, out, folded } = joints[i]
            const [x2, y2] = sign.fingers[i] ? out : folded
            const line = { x1: base[0], y1: base[1], initial: false, animate: { x2, y2 }, transition: move }
            return (
              <g key={i}>
                <motion.line className="sign-finger-edge" {...line} />
                <motion.line className="sign-finger" {...line} />
                <motion.line className="sign-sensor" {...line} />
                <motion.circle className="sign-dot" r="3.2" initial={false} animate={{ cx: x2, cy: y2 }} transition={move} />
              </g>
            )
          })}
        </g>
      </motion.g>
    </g>
  )
}

/** An illustration of the idea: a signed word goes in, and speech comes out in several languages. */
export default function SignDemo() {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const [choice, setChoice] = useState(null) // null until the visitor presses the button
  const [step, setStep] = useState(0)
  const wanted = choice ?? !reduced
  const playing = wanted && inView

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setStep((n) => (n + 1) % (signs.length * languages.length)), BEAT)
    return () => clearInterval(timer)
  }, [playing])

  const sign = signs[Math.floor(step / languages.length)]
  const spoken = step % languages.length

  return (
    <div className="demo sign" ref={ref} data-playing={playing}>
      <button type="button" className="icon-button sign-toggle" aria-label={wanted ? 'Pause animation' : 'Play animation'} onClick={() => setChoice(!wanted)}>
        {wanted ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
      <svg viewBox="0 0 480 240" role="img" aria-label="Animation: a hand signs a word and a speaker says it in English, Hindi, Tamil and Telugu">
        <defs>
          <linearGradient id="sign-arm-fade" gradientUnits="userSpaceOnUse" x1="0" y1="45" x2="0" y2="115">
            <stop stopColor="#c6caf0" />
            <stop offset="1" stopColor="#c6caf0" stopOpacity="0" />
          </linearGradient>
        </defs>
        <Hand sign={sign} playing={playing} />
        <path className="sign-signal" d="M212 122H318" />
        <g transform="translate(366 122)">
          <rect className="sign-box" x="-34" y="-62" width="68" height="124" rx="12" />
          <circle className="sign-cone" cy="-32" r="12" />
          <circle className="sign-cone" cy="20" r="25" />
          <circle className="sign-cone sign-thump" cy="20" r="11" />
          <path className="sign-arc" d="M48 -18A26 26 0 0 1 48 18" />
          <path className="sign-arc" d="M61 -34A48 48 0 0 1 61 34" />
          <path className="sign-arc" d="M74 -50A70 70 0 0 1 74 50" />
        </g>
      </svg>
      <div className="sign-out" aria-hidden="true">
        <motion.p key={step} lang={languages[spoken].code} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {sign.words[spoken]}
        </motion.p>
        <ul>
          {languages.map(({ code, name }, i) => <li key={code} data-on={i === spoken}>{name}</li>)}
        </ul>
      </div>
    </div>
  )
}
