import { useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useRef, useState } from 'react'
import page from '../../assets/portfolio-page.webp'

/** This very page in a small browser window, scrolling from top to bottom and back. */
export default function ScrollDemo() {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  return (
    <div className="demo clip" ref={ref} data-playing={inView && !paused && !reduced}>
      <p className="clip-bar" aria-hidden="true"><i /><i /><i /><span>AVINASH_PORTFOLIO</span></p>
      <div className="clip-view">
        <img src={page} width="640" height="2911" loading="lazy" decoding="async" alt="The portfolio page scrolling by: the jet in the hero, then about, education, projects, skills, experience and contact" />
      </div>
      {!reduced && (
        <button type="button" className="icon-button clip-toggle" aria-label={paused ? 'Play preview' : 'Pause preview'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}
