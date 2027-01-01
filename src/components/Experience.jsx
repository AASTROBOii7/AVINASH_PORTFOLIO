import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { experience } from '../data/site.js'
import { duration, formatRange } from '../lib/dates.js'
import { spotlight } from '../lib/spotlight.js'
import Guard from './Guard.jsx'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

const RoverStage = lazy(() => import('./RoverStage.jsx'))

const clamp = (n) => Math.min(1, Math.max(0, n))
const canBuild = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}

function Timeline() {
  return (
    <ol className="timeline">
      {experience.map(({ org, type, roles }) => (
        <li key={org}>
          <p className="timeline-date">
            <span>{type}</span>
            {roles.length > 1 && <span>{duration(roles.at(-1).start, roles[0].end)}</span>}
          </p>
          <Reveal className="card-slot" onPointerMove={spotlight}>
            <article className="card job">
              <h3>{org}</h3>
              <ol className="roles">
                {roles.map(({ title, start, end, status = end ? undefined : 'Present' }) => (
                  <li key={title} data-status={status}>
                    <div>
                      <h4>{title}</h4>
                      <p className="num">{formatRange(start, end)} <span>({duration(start, end)})</span></p>
                    </div>
                    {status && <p className="pill">{status}</p>}
                  </li>
                ))}
              </ol>
            </article>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}

/** A Mars rover that is put together as the page scrolls through `layout`. */
function Rover({ layout, onFail }) {
  const stage = useRef(null)
  const target = useRef(0) // 0 to 1 builds it, 1 to 2 drives it
  const [wanted, setWanted] = useState(false) // fetched only once someone is on the way
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const screen = window.innerHeight
      const wide = window.innerWidth >= 900
      const box = layout.current.getBoundingClientRect()
      // Starts once the whole rover is in view and held in place, is finished a little before it leaves, and drives in between
      const { top, marginTop } = getComputedStyle(stage.current)
      const above = wide ? 0 : stage.current.previousElementSibling.offsetHeight + parseFloat(marginTop) // the heading, on a phone
      const gone = parseFloat(top) - box.top - above
      const left = box.bottom - screen * (wide ? 1 : 0.72)
      const finale = screen * 0.25
      target.current = left < finale ? 1 + clamp(1 - left / finale) : clamp(gone / Math.max(1, gone + left - finale))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const coming = new IntersectionObserver(([entry]) => entry.isIntersecting && setWanted(true), { rootMargin: '200% 0px' })
    const near = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { rootMargin: '10% 0px' })
    coming.observe(layout.current)
    near.observe(layout.current)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      coming.disconnect()
      near.disconnect()
    }
  }, [layout])

  return (
    <div className="rover-stage" ref={stage} aria-hidden="true">
      {wanted && <Guard onFail={onFail}><Suspense fallback={null}><RoverStage running={running} target={target} /></Suspense></Guard>}
    </div>
  )
}

/** The timeline, with the rover beside it, or above it on a phone. Without the rover where that cannot or should not run. */
export default function Experience() {
  const layout = useRef(null)
  const [rover, setRover] = useState(canBuild)
  return (
    <section className={`section wrap${rover ? ' rover-section' : ''}`} id="experience">
      <div className={rover ? 'rover-layout' : undefined} ref={layout}>
        <SectionHead index="05" label="Experience" title="Internships and Jobs" accent="Jobs" />
        {rover && <Rover layout={layout} onFail={() => setRover(false)} />}
        <Timeline />
      </div>
    </section>
  )
}
