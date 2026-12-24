import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { POEMS, WHY, poemAt } from '../data/poems.js'
import LiteratureSurface from './LiteratureSurface.jsx'
import PoemScene from './PoemScene.jsx'
import Podium from './Podium.jsx'
import SpacePage from './SpacePage.jsx'

const SURFACE = '#/literature'
const SWAP = 620 // ms until the light covers everything, and the place changes
const CLEAR = 1300 // ms until it is gone again

/** The words. Their size follows the number of lines, so that a poem fits on one screen where it can. */
function Poem({ poem, stop }) {
  const verses = poem.text.split('\n\n').map((verse) => verse.split('\n'))
  const lines = verses.flat().length
  const long = verses.length > 6
  const paint = (line) => {
    const [before, after] = poem.gold ? line.split(poem.gold) : [line]
    return after === undefined ? line : <>{before}<span className="lit-gold">{poem.gold}</span>{after}</>
  }
  return (
    <article className="lit-poem" data-ink={poem.ink} data-long={long || undefined} style={{ '--rows': (lines + (verses.length - 1) * 0.7) / (long ? 2 : 1) }}>
      <h1 className="label">Poem {stop} of {POEMS.length}</h1>
      {/* Focusable, so that a long poem can be scrolled with the keyboard */}
      <div className="lit-text" tabIndex={0} role="group" aria-label={`Poem ${stop}`}>
        {verses.map((verse, i) => (
          <p key={i}>{verse.map((line, j) => <span key={j} style={{ '--n': verses.slice(0, i).flat().length + j }}>{paint(line)}</span>)}</p>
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
  const [beaming, setBeaming] = useState(false)
  const timers = useRef([])
  const reduced = useReducedMotion()
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const poem = poemAt(route)
  const stop = POEMS.indexOf(poem) + 1 // 0 is the surface
  const next = stop < POEMS.length ? `${SURFACE}/${stop + 1}` : SURFACE
  const hint = next === SURFACE ? 'Back to the surface' : stop ? 'Next poem' : 'Step into my poems'

  const teleport = (e) => {
    if (reduced || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (beaming) return
    setBeaming(true)
    timers.current = [
      setTimeout(() => { window.location.hash = next }, SWAP),
      setTimeout(() => setBeaming(false), CLEAR),
    ]
  }

  return (
    <SpacePage
      title={poem ? poem.text.split('\n')[0].replace(/[,.]$/, '') : 'Literature'}
      back={stop ? { href: SURFACE, label: 'Back to the Surface' } : undefined}
      arriving={arriving}
      className="lit wrap"
    >
      {poem ? <PoemScene key={poem.scene} name={poem.scene} /> : <LiteratureSurface />}
      {poem ? (
        <Poem key={`poem-${stop}`} poem={poem} stop={stop} />
      ) : (
        <section className="lit-why">
          <p className="label">Welcome to planet Literature</p>
          <h1>Why <span className="accent">poetry?</span></h1>
          {WHY.map((text) => <p key={text}>{text}</p>)}
        </section>
      )}
      <Podium href={next} hint={hint} beaming={beaming} onClick={teleport} />
      {beaming && <div className="beam" aria-hidden="true" />}
    </SpacePage>
  )
}
