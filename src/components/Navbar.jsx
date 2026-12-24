import { motion, useScroll } from 'framer-motion'
import { Menu, RotateCcw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { sections } from '../data/site.js'

function useCurrentSection() {
  const [current, setCurrent] = useState(null)
  useEffect(() => {
    // A thin band across the middle of the screen: whatever crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setCurrent(e.target.id)
      }),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    const ids = ['top', ...sections.map((s) => s.id)]
    ids.forEach((id) => observer.observe(document.getElementById(id)))
    return () => observer.disconnect()
  }, [])
  return current
}

export default function Navbar({ onReplay }) {
  const [open, setOpen] = useState(false)
  const current = useCurrentSection()
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="nav">
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <div className="nav-row wrap">
        <a className="monogram" href="#top" aria-label="GSA, back to top">GSA</a>
        <p className="status">Available to connect</p>
        <nav id="nav-links" className="nav-links" data-open={open} aria-label="Sections">
          {sections.map(({ id, label }) => (
            <a key={id} className={id === 'contact' ? 'nav-cta' : undefined} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button type="button" className="icon-button" aria-label="Replay intro" title="Replay intro" onClick={() => { setOpen(false); onReplay() }}>
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <button type="button" className="icon-button nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
  )
}
