import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Education from './components/Education.jsx'
import Experience from './components/Experience.jsx'
import Hero from './components/Hero.jsx'
import Intro from './components/intro/Intro.jsx'
import LiteraturePage from './components/LiteraturePage.jsx'
import Navbar from './components/Navbar.jsx'
import ParticleField from './components/ParticleField.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import SpaceBackdrop from './components/SpaceBackdrop.jsx'
import SpaceRide from './components/SpaceRide.jsx'
import TravelBlog from './components/TravelBlog.jsx'
import { poemAt } from './data/poems.js'
import { prepareSky } from './lib/sky.js'
import { SURFACE, TRAVEL, useTeleport } from './lib/useTeleport.js'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Hash routing: the server only ever sees the base URL, so a refresh on GitHub Pages never 404s.
// The pages out in space; any other hash is the portfolio.
const spaceRoute = () => {
  const { hash } = window.location
  if (/^#\/(planets|music|sport|hobbies)$/.test(hash)) return TRAVEL // links from when there were more planets
  return hash === TRAVEL || hash === SURFACE || poemAt(hash) ? hash : null
}
const onHashChange = (notify) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

// playing: the fall covers the page. opening: the page shows through the
// aperture. done: the intro is unmounted.
export default function App() {
  const [phase, setPhase] = useState(() => (prefersReducedMotion() || spaceRoute() ? 'done' : 'playing'))
  const route = useSyncExternalStore(onHashChange, spaceRoute)
  const [riding, setRiding] = useState(false)
  const { stage, teleport } = useTeleport(route)
  const leftPortfolio = useRef(false)

  // Open each page in space at its top (Literature is the foot of the travel page), and come back to the button that led there.
  useLayoutEffect(() => {
    if (route) {
      leftPortfolio.current = true
      if (route === SURFACE) document.getElementById('literature').scrollIntoView({ block: 'end', behavior: 'instant' })
      else window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (leftPortfolio.current) {
      leftPortfolio.current = false
      document.getElementById('about').scrollIntoView({ behavior: 'instant' })
      if (!prefersReducedMotion()) document.getElementById('main').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' })
      document.getElementById('know-me-better').focus({ preventScroll: true })
    }
  }, [route])

  // Get the night sky ready in a quiet moment, before anyone sets off
  useEffect(() => {
    if (phase !== 'done') return
    if (!window.requestIdleCallback) {
      const timer = setTimeout(prepareSky, 1500)
      return () => clearTimeout(timer)
    }
    const idle = window.requestIdleCallback(prepareSky, { timeout: 4000 })
    return () => window.cancelIdleCallback(idle)
  }, [phase])

  const open = useCallback(() => setPhase('opening'), [])
  const finish = useCallback(() => setPhase('done'), [])
  const replay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase('playing')
  }

  const goToTravel = useCallback(() => { window.location.hash = TRAVEL }, [])
  const endRide = useCallback(() => setRiding(false), [])
  // The link still works by itself: for reduced motion, and for opening in a new tab.
  const startRide = (e) => {
    if (prefersReducedMotion() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setRiding(true)
  }
  // Keyed, so the ride carries on while the page beneath it changes.
  const ride = riding && <SpaceRide key="ride" onNavigate={goToTravel} onDone={endRide} />

  if (route) {
    const poem = poemAt(route)
    return (
      <MotionConfig reducedMotion="user">
        {!poem && <SpaceBackdrop key="sky" calm={riding || stage === 'out'} />}
        {poem
          ? <LiteraturePage key="literature" poem={poem} stage={stage} teleport={teleport} />
          : <TravelBlog key="travel" arriving={riding} stage={stage} teleport={teleport} />}
        {stage && <div key="beam" className="beam" data-stage={stage} aria-hidden="true"><span className="beam-light" /><span className="beam-ray" /></div>}
        {ride}
      </MotionConfig>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div inert={phase !== 'done' || riding}>
        <ParticleField active={phase !== 'playing'} />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar onReplay={replay} />
        <main id="main" tabIndex={-1}>
          <Hero revealed={phase !== 'playing'} />
          <About onKnowMore={startRide} />
          <Education />
          <Projects />
          <Skills />
          <Experience />
        </main>
        <Contact />
      </div>
      {phase !== 'done' && <Intro onOpen={open} onDone={finish} />}
      {ride}
    </MotionConfig>
  )
}
