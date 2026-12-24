import { MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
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

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// playing: the fall covers the page. opening: the page shows through the
// aperture. done: the intro is unmounted.
export default function App() {
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? 'done' : 'playing'))

  const open = useCallback(() => setPhase('opening'), [])
  const finish = useCallback(() => setPhase('done'), [])
  const replay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase('playing')
  }

  return (
    <MotionConfig reducedMotion="user">
      <div inert={phase !== 'done'}>
        <ParticleField active={phase !== 'playing'} />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar onReplay={replay} />
        <main id="main" tabIndex={-1}>
          <Hero revealed={phase !== 'playing'} />
          <About />
          <Education />
          <Projects />
          <Skills />
          <Experience />
        </main>
        <Contact />
      </div>
      {phase !== 'done' && <Intro onOpen={open} onDone={finish} />}
    </MotionConfig>
  )
}
