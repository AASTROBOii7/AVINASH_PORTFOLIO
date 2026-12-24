import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { POEMS } from '../data/poems.js'

const Picture = ({ poem: { picture, size, text }, ...rest }) => (
  <img src={picture} width={size[0]} height={size[1]} alt={text} loading="lazy" decoding="async" {...rest} />
)

/** The poems one at a time, as large as the screen allows. `ref.show(i)` opens it; `onClose` gets the poem it was left at. */
export default function PoemViewer({ ref, onClose }) {
  const dialogRef = useRef(null)
  const trackRef = useRef(null)
  const [at, setAt] = useState(null) // the picture that is open

  const open = at !== null
  useEffect(() => {
    if (open) document.documentElement.classList.add('viewing')
    return () => document.documentElement.classList.remove('viewing') // lets the page behind scroll again
  }, [open])

  const show = (i) => {
    dialogRef.current.showModal()
    trackRef.current.scrollTo({ left: i * trackRef.current.clientWidth, behavior: 'instant' })
    setAt(i)
  }
  useImperativeHandle(ref, () => ({ show }))
  const step = (by) => {
    const next = Math.min(POEMS.length - 1, Math.max(0, at + by))
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    trackRef.current.scrollTo({ left: next * trackRef.current.clientWidth, behavior: calm ? 'instant' : 'smooth' })
    setAt(next)
  }
  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    e.stopPropagation() // the book behind has pages to turn as well
    step(by)
  }
  const settle = () => {
    const { scrollLeft, clientWidth } = trackRef.current
    if (open && clientWidth) setAt(Math.round(scrollLeft / clientWidth))
  }
  // A turned phone changes the width of every slide
  useEffect(() => {
    if (!open) return
    const keep = () => trackRef.current.scrollTo({ left: at * trackRef.current.clientWidth, behavior: 'instant' })
    window.addEventListener('resize', keep)
    return () => window.removeEventListener('resize', keep)
  }, [open, at])

  const close = () => dialogRef.current.close()
  return (
    <dialog ref={dialogRef} className="viewer" aria-label="Poem pictures" onClose={() => { onClose(at); setAt(null) }} onKeyDown={onKeyDown}>
      <div ref={trackRef} className="viewer-track" onScrollEnd={settle} onClick={(e) => { if (e.target.tagName !== 'IMG') close() }}>
        {POEMS.map((poem, i) => (
          <div key={poem.picture} aria-hidden={i !== at || undefined}>{open && <Picture poem={poem} loading={Math.abs(i - at) < 2 ? 'eager' : 'lazy'} />}</div>
        ))}
      </div>
      <button type="button" className="viewer-button viewer-close" aria-label="Close" onClick={close}><X size={22} /></button>
      <button type="button" className="viewer-button viewer-prev" aria-label="Previous poem" disabled={at === 0} onClick={() => step(-1)}><ChevronLeft size={26} /></button>
      <button type="button" className="viewer-button viewer-next" aria-label="Next poem" disabled={at === POEMS.length - 1} onClick={() => step(1)}><ChevronRight size={26} /></button>
    </dialog>
  )
}
