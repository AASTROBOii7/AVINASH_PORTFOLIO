import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Calendar, ImageIcon, MapPin, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { spotlight } from '../lib/spotlight.js'
import Reveal from './Reveal.jsx'

// ADD YOUR TRAVELS HERE
// 1. Drop your .jpg/.png files into:  public/travel/
// 2. Add or edit an entry below, with image: 'travel/<file name>'.
//    File names are case-sensitive once deployed (Beach.JPG is not beach.jpg).
// Until its image exists, an entry shows a dark placeholder card.
const TRAVEL_POSTS = [
  // Sample details: replace these with your own trips.
  { title: 'Ruins at golden hour', location: 'Hampi, Karnataka', date: 'December 2025', note: 'Boulder hills, temple ruins and a slow sunset over the Tungabhadra.', image: 'travel/hampi.jpg' },
  { title: 'Coffee country', location: 'Coorg, Karnataka', date: 'October 2025', note: 'Misty mornings, winding roads and coffee estates in every direction.', image: 'travel/coorg.jpg' },
  { title: 'City of lakes', location: 'Udaipur, Rajasthan', date: 'February 2025', note: 'Palaces on the water, narrow lanes and rooftop views after dark.', image: 'travel/udaipur.jpg' },
  { title: 'By the sea', location: 'Gokarna, Karnataka', date: 'January 2025', note: 'Cliff trails from beach to beach, with the sea in sight the whole way.', image: 'travel/gokarna.jpg' },
]

const EASE = [0.16, 1, 0.3, 1]

/** The placeholder holds the space until the image loads, and stays if there isn't one. */
function Photo({ post, lazy }) {
  const [status, setStatus] = useState(post.image ? 'loading' : 'missing')
  return (
    <span className="travel-photo">
      {status !== 'loaded' && (
        <span className="travel-placeholder">
          <ImageIcon size={28} strokeWidth={1.5} aria-hidden="true" />
          {status === 'missing' && 'Photo coming soon'}
        </span>
      )}
      {status !== 'missing' && (
        <img
          src={import.meta.env.BASE_URL + post.image}
          alt={`${post.title}, ${post.location}`}
          loading={lazy ? 'lazy' : undefined}
          data-pending={status === 'loading' ? '' : undefined}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('missing')}
        />
      )}
    </span>
  )
}

function Details({ post }) {
  return (
    <span className="travel-copy">
      <span className="travel-title">{post.title}</span>
      <span className="travel-meta">
        <span><MapPin size={14} aria-hidden="true" />{post.location}</span>
        <span><Calendar size={14} aria-hidden="true" />{post.date}</span>
      </span>
      <span className="travel-note">{post.note}</span>
    </span>
  )
}

function Lightbox({ post, onClose }) {
  const ref = useRef(null)

  // A native modal dialog traps focus, and hands it back to the card on close.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <motion.dialog
      ref={ref}
      className="lightbox"
      aria-label={post.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClose={(e) => !e.currentTarget.open && onClose()}
    >
      <motion.div
        className="lightbox-panel"
        initial={{ scale: 0.94, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <button type="button" className="icon-button lightbox-close" aria-label="Close photo" onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
        <Photo post={post} />
        <Details post={post} />
      </motion.div>
    </motion.dialog>
  )
}

export default function TravelBlog() {
  const [selected, setSelected] = useState(null)
  const mainRef = useRef(null)

  useEffect(() => {
    const title = document.title
    document.title = `Places I’ve Been | ${title}`
    mainRef.current.focus({ preventScroll: true })
    return () => { document.title = title }
  }, [])

  return (
    <motion.div className="travel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <header className="nav">
        <div className="nav-row wrap">
          <a className="button travel-back" href="#about"><ArrowLeft size={18} aria-hidden="true" /> Back to Portfolio</a>
        </div>
      </header>
      <main className="wrap" ref={mainRef} tabIndex={-1}>
        <p className="label">Beyond the code</p>
        <h1>Places I’ve <span className="accent">Been</span></h1>
        <p className="travel-intro">
          A visual log of places I’ve traveled to, stories collected, and moments worth keeping.
        </p>
        <div className="travel-grid">
          {TRAVEL_POSTS.map((post, i) => (
            <Reveal key={i} className="card-slot" onPointerMove={spotlight} delay={(i % 2) * 0.08}>
              <button type="button" className="card travel-card" aria-haspopup="dialog" onClick={() => setSelected(post)}>
                <Photo post={post} lazy />
                <Details post={post} />
              </button>
            </Reveal>
          ))}
        </div>
      </main>
      <AnimatePresence>
        {selected && <Lightbox post={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </motion.div>
  )
}
