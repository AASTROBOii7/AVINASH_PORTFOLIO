import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { useRef, useState, useSyncExternalStore } from 'react'
import { POEMS } from '../data/poems.js'
import PoemViewer from './PoemViewer.jsx'

const LAST = POEMS.length - 1
const roomForTwo = window.matchMedia('(min-width: 700px)')
const onRoomChange = (notify) => {
  roomForTwo.addEventListener('change', notify)
  return () => roomForTwo.removeEventListener('change', notify)
}

/** One side of a sheet: a poem's picture mounted on paper, or bare paper. */
function Page({ index, side, shown }) {
  const poem = POEMS[index]
  return (
    <div className="page" data-side={side} aria-hidden={!shown || undefined}>
      {poem && <img src={poem.picture} width={poem.size[0]} height={poem.size[1]} alt={poem.text} loading="lazy" decoding="async" draggable="false" />}
    </div>
  )
}

/** The poems as a book: two pages side by side, or one at a time on a phone. */
export default function PoemBook() {
  const two = useSyncExternalStore(onRoomChange, () => roomForTwo.matches)
  const [at, setAt] = useState(0) // the poem we are at; on a spread, either of its two
  const viewer = useRef(null)
  const press = useRef(null)

  const step = two ? 2 : 1
  const first = at - (at % step)
  const turned = first / step // sheets lying on the left
  const turn = (by) => setAt((now) => {
    const next = now - (now % step) + by * step
    return next < 0 || next > LAST ? now : next
  })

  // Sheets that turn: on a spread the first and last page lie still, and each sheet carries the two between
  const sheets = Array.from({ length: two ? LAST / 2 - 0.5 : LAST }, (_, i) => (two ? [2 * i + 1, 2 * i + 2] : [i, null]))
  const page = (index, side) => (
    <Page index={index} side={side} shown={index >= first && index < first + step} />
  )

  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    turn(by)
  }
  // A swipe turns the page its own way; a tap turns the page that was tapped
  const onPointerUp = (e) => {
    const from = press.current
    press.current = null
    if (!from || e.button) return
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y]
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return turn(dx < 0 ? 1 : -1)
    if (Math.hypot(dx, dy) > 10) return
    const box = e.currentTarget.getBoundingClientRect()
    turn(e.clientX < box.left + box.width * (two ? 0.5 : 0.3) ? -1 : 1)
  }

  return (
    <div className="book" role="group" aria-label="Book of poems" onKeyDown={onKeyDown}>
      <div
        className="book-pages"
        key={two ? 'two' : 'one'}
        data-two={two || undefined}
        onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { press.current = null }}
      >
        {two && page(0, 'left')}
        {sheets.map(([front, back], i) => (
          <div key={front} className="sheet" data-turned={i < turned || undefined} style={{ zIndex: i < turned ? i + 1 : sheets.length - i }}>
            {page(front, 'right')}
            {page(back, 'left')}
          </div>
        ))}
        {page(LAST, 'right')}
      </div>
      <div className="book-controls">
        <button type="button" aria-label="Turn back" disabled={first === 0} onClick={() => turn(-1)}><ChevronLeft size={22} /></button>
        <span aria-live="polite">{two ? `Poems ${first + 1} and ${first + 2}` : `Poem ${first + 1}`} of {POEMS.length}</span>
        <button type="button" aria-label="Turn the page" disabled={first + step > LAST} onClick={() => turn(1)}><ChevronRight size={22} /></button>
        <button type="button" aria-label="Read it large" onClick={() => viewer.current.show(first)}><Maximize2 size={18} /></button>
      </div>
      <PoemViewer ref={viewer} onClose={setAt} />
    </div>
  )
}
