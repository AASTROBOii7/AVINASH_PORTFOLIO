import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** The frame of every page out in space. */
export default function SpacePage({ title, back, className, children }) {
  const mainRef = useRef(null)

  useEffect(() => {
    const before = document.title
    document.title = `${title} | ${before}`
    mainRef.current.focus({ preventScroll: true })
    return () => { document.title = before }
  }, [title])

  return (
    <motion.div className="travel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <header className="nav">
        <div className="nav-row wrap">
          <a className="button travel-back" href={back.href} onClick={back.onClick}><ArrowLeft size={18} aria-hidden="true" /> {back.label}</a>
        </div>
      </header>
      <main className={className} ref={mainRef} tabIndex={-1}>{children}</main>
    </motion.div>
  )
}
