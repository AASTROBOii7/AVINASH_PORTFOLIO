import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { REGIONS } from '../data/travel.js'
import Globe from './Globe.jsx'
import SpaceBackdrop from './SpaceBackdrop.jsx'

const states = REGIONS[0].places.length
const countries = 1 + REGIONS.slice(1).reduce((sum, r) => sum + r.places.length, 0)

const NOTE = (
  <>
    <h2>We only get one life. <span className="accent">Travel beyond what you expect.</span></h2>
    <p>
      Go past the plan, the postcard view and the places you already know. Somewhere between a wrong turn and a
      stranger’s kindness, the world gets bigger and your worries get smaller.
    </p>
    <p>
      Every pin on this globe is a place I’ve stood in. What I carry home is a new way of looking at the next one, and
      there is always a next one.
    </p>
  </>
)

/** `arriving`: the spaceship ride is still landing its Earth on this page's globe. */
export default function TravelBlog({ arriving }) {
  const mainRef = useRef(null)

  useEffect(() => {
    const title = document.title
    document.title = `Places I’ve Been | ${title}`
    mainRef.current.focus({ preventScroll: true })
    return () => { document.title = title }
  }, [])

  return (
    <motion.div className="travel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <SpaceBackdrop />
      <header className="nav">
        <div className="nav-row wrap">
          <a className="button travel-back" href="#about"><ArrowLeft size={18} aria-hidden="true" /> Back to Portfolio</a>
        </div>
      </header>
      <main className="wrap" ref={mainRef} tabIndex={-1}>
        <Globe regions={REGIONS} still={arriving} note={NOTE}>
          <p className="label">Beyond everything here are</p>
          <h1>Places I’ve <span className="accent">Been</span></h1>
          <p className="travel-intro">
            {countries} countries and {states} states and union territories across India.
          </p>
        </Globe>
      </main>
    </motion.div>
  )
}
