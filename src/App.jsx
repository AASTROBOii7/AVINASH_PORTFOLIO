import { MotionConfig } from 'framer-motion'
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Education from './components/Education.jsx'
import Experience from './components/Experience.jsx'
import Hero from './components/Hero.jsx'
import Intro from './components/intro/Intro.jsx'
import Navbar from './components/Navbar.jsx'
import ParticleField from './components/ParticleField.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import SpaceRide from './components/SpaceRide.jsx'
import TravelBlog from './components/TravelBlog.jsx'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Hash routing: the server only ever sees the base URL, so a refresh on GitHub Pages never 404s.
const isTravelRoute = () => window.location.hash === '#/travel'
const onHashChange = (notify) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

// playing: the fall covers the page. opening: the page shows through the
// aperture. done: the intro is unmounted.
export default function App() {
  const [phase, setPhase] = useState(() => (prefersReducedMotion() || isTravelRoute() ? 'done' : 'playing'))
  const travel = useSyncExternalStore(onHashChange, isTravelRoute)
  const [riding, setRiding] = useState(false)
  const leftPortfolio = useRef(false)

  // Open the travel page at its top, and come back to the button that led there.
  useLayoutEffect(() => {
    if (travel) {
      leftPortfolio.current = true
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (leftPortfolio.current) {
      leftPortfolio.current = false
      document.getElementById('about').scrollIntoView({ behavior: 'instant' })
      document.getElementById('know-me-better').focus({ preventScroll: true })
    }
  }, [travel])

  const open = useCallback(() => setPhase('opening'), [])
  const finish = useCallback(() => setPhase('done'), [])
  const replay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase('playing')
  }

  const goToTravel = useCallback(() => { window.location.hash = '#/travel' }, [])
  const endRide = useCallback(() => setRiding(false), [])
  // The link still works by itself: for reduced motion, and for opening in a new tab.
  const startRide = (e) => {
    if (prefersReducedMotion() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setRiding(true)
  }
  // Keyed, so the ride carries on while the page beneath it changes.
  const ride = riding && <SpaceRide key="ride" onNavigate={goToTravel} onDone={endRide} />

  if (travel) return <MotionConfig reducedMotion="user"><TravelBlog arriving={riding} />{ride}</MotionConfig>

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
