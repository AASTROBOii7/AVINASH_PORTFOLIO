import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** The frame of every page out in space. `arriving` hides its planet while the ship brings it in. */
export default function SpacePage({ title, back = { href: '#/planets', label: 'Back to Planets' }, arriving, className = 'wrap', children, ...rest }) {
  const mainRef = useRef(null)

  useEffect(() => {
    const before = document.title
    document.title = `${title} | ${before}`
    mainRef.current.focus({ preventScroll: true })
    return () => { document.title = before }
  }, [title])

  return (
    <motion.div className="travel" data-arriving={arriving || undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <header className="nav">
        <div className="nav-row wrap">
          <a className="button travel-back" href={back.href} onClick={back.onClick}><ArrowLeft size={18} aria-hidden="true" /> {back.label}</a>
        </div>
      </header>
      <main className={className} ref={mainRef} tabIndex={-1} {...rest}>{children}</main>
    </motion.div>
  )
}
