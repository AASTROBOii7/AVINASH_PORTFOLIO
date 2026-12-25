import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Mail, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import portrait from '../assets/avinash.webp'
import { contact, name } from '../data/site.js'
import { spotlight } from '../lib/spotlight.js'
import { GitHubIcon, LinkedInIcon } from './BrandIcons.jsx'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'

const year = new Date().getFullYear()
const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${contact.email}&su=Hello%20Avinash%20-%20Portfolio%20Inquiry`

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
      <div className="wrap">
        <div className="contact-grid">
          <div>
            <SectionHead index="06" label="Contact" title="Working on something, hardware or software, that connects, computes or flies?" accent="connects, computes or flies">
              <p>I’d like to hear about it. You can also reach out just to get to know me, ask a question or have a chat. Email is the quickest way to reach me.</p>
            </SectionHead>
            <Reveal delay={0.1}>
              <div className="mail-box">
                <a className="mail-address" href={`mailto:${contact.email}`}>{contact.email}</a>
                <button type="button" className="button" onClick={copy}>
                  <Copy size={16} aria-hidden="true" />
                  Copy email
                </button>
              </div>
              <div className="actions">
                <a className="button button-primary" href={gmailCompose} target="_blank" rel="noopener noreferrer">
                  <Mail size={18} aria-hidden="true" />
                  Send email
                </a>
                <a className="button" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                  <LinkedInIcon />
                  LinkedIn
                </a>
                <a className="button" href={contact.github} target="_blank" rel="noopener noreferrer">
                  <GitHubIcon />
                  GitHub
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal className="card-slot portrait" delay={0.15} onPointerMove={spotlight}>
            <figure className="card">
              <img src={portrait} width="800" height="1000" loading="lazy" alt="Avinash on a snowy mountainside, wearing a brown flight jacket, sunglasses and a black beanie" />
              <figcaption>
                <span>Avinash</span>
                <span className="place"><MapPin size={14} aria-hidden="true" /> Bengaluru, India</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
        <div className="footer-row">
          <p>© {year} {name.join(' ')}. All rights reserved.</p>
          <a href="#top">Back to top</a>
        </div>
      </div>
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
