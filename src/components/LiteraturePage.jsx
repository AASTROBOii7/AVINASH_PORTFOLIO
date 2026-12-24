import { useLayoutEffect, useRef, useState } from 'react'
import { POEMS } from '../data/poems.js'
import { fitPoem } from '../lib/fit.js'
import { SURFACE } from '../lib/useTeleport.js'
import PoemScene from './PoemScene.jsx'
import Podium from './Podium.jsx'
import SpacePage from './SpacePage.jsx'

/** The words, all of them on screen at once, as large as the space beside (or above) the podium allows. */
function Poem({ poem, stop }) {
  const spaceRef = useRef(null)
  const [fit, setFit] = useState(null)

  useLayoutEffect(() => {
    const space = spaceRef.current
    const verses = poem.text.split('\n\n').map((verse) => verse.split('\n'))
    const ctx = document.createElement('canvas').getContext('2d')
    const lay = () => {
      const [width, height] = [space.clientWidth, space.clientHeight]
      if (!width || !height) return
      ctx.font = `100px ${getComputedStyle(space).fontFamily}`
      const beside = window.innerWidth >= 900
      setFit(fitPoem(verses, (line) => ctx.measureText(line).width / 100 + 0.02, {
        width, height, most: beside ? Math.min(34, window.innerWidth * 0.022) : 22, tightest: beside ? 1.5 : 1.35, columns: beside ? 3 : 2,
      }))
    }
    const sizes = new ResizeObserver(lay)
    sizes.observe(space)
    document.fonts.ready.then(lay) // the letters may only now have their real widths
    return () => sizes.disconnect()
  }, [poem])

  const paint = (line) => {
    const [before, after] = poem.gold ? line.split(poem.gold) : [line]
    return after === undefined ? line : <>{before}<span className="lit-gold">{poem.gold}</span>{after}</>
  }
  return (
    <article className="lit-poem">
      <h1 className="label">Poem {stop} of {POEMS.length}</h1>
      <div className="lit-text" ref={spaceRef} style={fit && { fontSize: `${fit.size}px`, lineHeight: fit.leading }}>
        <div className="lit-columns">
          {fit?.columns.map((column, c) => (
            <div key={c}>
              {column.map((verse, i) => <p key={i}>{verse.map((line, j) => <span key={j} className="lit-line">{paint(line)}</span>)}</p>)}
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

/** A poem and its place (#/literature/1, /2, ...). One component for all of them, so the podium never moves while the place around it changes. */
export default function LiteraturePage({ poem, stage, teleport }) {
  const stop = POEMS.indexOf(poem) + 1
  const last = stop === POEMS.length
  const next = last ? SURFACE : `${SURFACE}/${stop + 1}`
  return (
    <SpacePage
      title={poem.text.split('\n')[0].replace(/[,.]$/, '')}
      back={{ href: SURFACE, label: 'Back to the Surface', onClick: (e) => teleport(e, SURFACE) }}
      className="lit wrap"
    >
      <PoemScene key={poem.scene} name={poem.scene} calm={stage === 'out'} />
      <Poem key={`poem-${stop}`} poem={poem} stop={stop} />
      <Podium href={next} hint={last ? 'Back to the surface' : 'Next poem'} beaming={stage === 'out'} onClick={(e) => teleport(e, next)} />
    </SpacePage>
  )
}
