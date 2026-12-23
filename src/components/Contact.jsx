import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contact, name } from '../data/site.js'
import Reveal from './Reveal.jsx'

export default function Contact() {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setToast({ ok: true, text: 'Email copied' })
    } catch {
      // Clipboard access is blocked on insecure origins and by some browsers.
      setToast({ ok: false, text: 'Couldn’t copy. Select the address instead.' })
    }
  }

  return (
    <footer className="section contact" id="contact">
      <Reveal className="wrap">
        <h2>Contact</h2>
        <p className="lede">Working on something that flies, connects or computes? I’d like to hear about it.</p>
        <div className="mail">
          <a className="mail-address" href={`mailto:${contact.email}`}>{contact.email}</a>
          <button type="button" className="button" onClick={copy}>
            <Copy size={16} aria-hidden="true" />
            Copy email
          </button>
        </div>
        <div className="footer-row">
          <p>{name.join(' ')}</p>
          <ul>
            <li><a href={contact.github} target="_blank" rel="noreferrer">GitHub</a></li>
            <li><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
            <li><a href={`mailto:${contact.email}`}>Email</a></li>
          </ul>
        </div>
      </Reveal>
      <div className="toast-region" role="status">
        <AnimatePresence>
          {toast && (
            <motion.p
              className="toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {toast.ok && <Check size={16} aria-hidden="true" />}
              {toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </footer>
  )
}
