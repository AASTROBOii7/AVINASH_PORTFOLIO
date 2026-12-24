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
import PlanetPage from './components/PlanetPage.jsx'
import Planets from './components/Planets.jsx'
import SpaceBackdrop from './components/SpaceBackdrop.jsx'
import SpaceRide from './components/SpaceRide.jsx'
import TravelBlog from './components/TravelBlog.jsx'
import Voyage from './components/Voyage.jsx'
import { poemAt } from './data/poems.js'
import { PLANETS } from './data/planets.js'
import { prepareSky } from './lib/sky.js'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Hash routing: the server only ever sees the base URL, so a refresh on GitHub Pages never 404s.
// The pages out in space; any other hash is the portfolio.
const spaceRoute = () => {
  const { hash } = window.location
  const known = hash === '#/planets' || PLANETS.some((p) => p.href === hash) || poemAt(hash)
  return known ? hash : null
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
  const [voyage, setVoyage] = useState(null) // the planet the ship is flying to
  const leftPortfolio = useRef(false)

  // Open each page in space at its top, and come back to the button that led there.
  useLayoutEffect(() => {
    if (route) {
      leftPortfolio.current = true
      window.scrollTo({ top: 0, behavior: 'instant' })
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

  const goToPlanets = useCallback(() => { window.location.hash = '#/planets' }, [])
  const endRide = useCallback(() => setRiding(false), [])
  const endVoyage = useCallback(() => setVoyage(null), [])
  // The links still work by themselves: for reduced motion, and for opening in a new tab.
  const animates = (e) => {
    if (prefersReducedMotion() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false
    e.preventDefault()
    return true
  }
  const startRide = (e) => { if (animates(e)) setRiding(true) }
  const startVoyage = (e, planet) => { if (animates(e) && !voyage && !riding) setVoyage(planet) }
  // Keyed, so the ride carries on while the page beneath it changes.
  const ride = riding && <SpaceRide key="ride" onNavigate={goToPlanets} onDone={endRide} />

  if (route) {
    const planet = PLANETS.find((p) => p.href === route || route.startsWith(`${p.href}/`))
    const arriving = voyage !== null
    return (
      <MotionConfig reducedMotion="user">
        {!poemAt(route) && <SpaceBackdrop key="sky" calm={riding || arriving} />}
        {!planet && <Planets key="planets" still={riding} leaving={voyage?.id} onChoose={startVoyage} />}
        {planet?.id === 'earth' && <TravelBlog key="earth" arriving={arriving} />}
        {planet?.id === 'literature' && <LiteraturePage key="literature" route={route} arriving={arriving} />}
        {planet && !['earth', 'literature'].includes(planet.id) && <PlanetPage key={planet.id} planet={planet} arriving={arriving} />}
        {voyage && <Voyage key="voyage" planet={voyage} onDone={endVoyage} />}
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
