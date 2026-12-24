import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { POEMS, WHY, poemAt } from '../data/poems.js'
import LiteratureSurface from './LiteratureSurface.jsx'
import PoemScene from './PoemScene.jsx'
import Podium from './Podium.jsx'
import SpacePage from './SpacePage.jsx'

const SURFACE = '#/literature'
const COVER = 640 // ms until the light covers everything, and the place changes
const SETTLE = 120 // ms for the new place to be painted behind it
const CLEAR = 900 // ms for the light to fade

/** The words, large, running down the page for as long as they need. */
function Poem({ poem, stop }) {
  const verses = poem.text.split('\n\n').map((verse) => verse.split('\n'))
  const paint = (line) => {
    const [before, after] = poem.gold ? line.split(poem.gold) : [line]
    return after === undefined ? line : <>{before}<span className="lit-gold">{poem.gold}</span>{after}</>
  }
  return (
    <article className="lit-poem">
      <h1 className="label">Poem {stop} of {POEMS.length}</h1>
      {/* Focusable, because on a phone the words scroll by themselves above the podium */}
      <div className="lit-text" tabIndex={0} role="group" aria-label={`Poem ${stop}`}>
        {verses.map((verse, i) => (
          <p key={i}>{verse.map((line, j) => <span key={j} className="lit-line">{paint(line)}</span>)}</p>
        ))}
      </div>
    </article>
  )
}

/**
 * Planet Literature: its surface, and the poems its teleporter leads to (#/literature/1, /2, ...).
 * One component for all of them, so the podium never moves while the place around it changes.
 */
export default function LiteraturePage({ route, arriving }) {
  const [beam, setBeam] = useState(null) // { to, stage }: 'out' while light covers this place, 'in' while it clears from the next
  const reduced = useReducedMotion()
  const target = beam?.to
  const stage = beam?.stage
  const there = target === route

  // The light only clears once the next place is really on screen, however long that takes
  useEffect(() => {
    if (!target) return
    if (stage === 'in') {
      const timer = setTimeout(() => setBeam(null), CLEAR)
      return () => clearTimeout(timer)
    }
    if (!there) {
      const timer = setTimeout(() => { window.location.hash = target }, COVER)
      return () => clearTimeout(timer)
    }
    let timer
    const frame = requestAnimationFrame(() => { timer = setTimeout(() => setBeam({ to: target, stage: 'in' }), SETTLE) })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [target, stage, there])

  const poem = poemAt(route)
  const stop = POEMS.indexOf(poem) + 1 // 0 is the surface
  const next = stop < POEMS.length ? `${SURFACE}/${stop + 1}` : SURFACE
  const hint = next === SURFACE ? 'Back to the surface' : stop ? 'Next poem' : 'Step into my poems'

  const teleport = (e, to) => {
    if (reduced || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (!beam) setBeam({ to, stage: 'out' })
  }

  return (
    <SpacePage
      title={poem ? poem.text.split('\n')[0].replace(/[,.]$/, '') : 'Literature'}
      back={stop ? { href: SURFACE, label: 'Back to the Surface', onClick: (e) => teleport(e, SURFACE) } : undefined}
      arriving={arriving}
      className="lit wrap"
    >
      {poem ? <PoemScene key={poem.scene} name={poem.scene} calm={stage === 'out'} /> : <LiteratureSurface />}
      {poem ? (
        <Poem key={`poem-${stop}`} poem={poem} stop={stop} />
      ) : (
        <section className="lit-why">
          <p className="label">Welcome to planet Literature</p>
          <h1>Why <span className="accent">poetry?</span></h1>
          {WHY.map((text) => <p key={text}>{text}</p>)}
        </section>
      )}
      <Podium href={next} hint={hint} beaming={stage === 'out'} onClick={(e) => teleport(e, next)} />
      {beam && <div className="beam" data-stage={stage} aria-hidden="true"><span className="beam-light" /><span className="beam-ray" /></div>}
    </SpacePage>
  )
}
