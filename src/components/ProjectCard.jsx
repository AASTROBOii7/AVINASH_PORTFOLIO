import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { spotlight } from '../lib/spotlight.js'
import { ArrowUpRight } from 'lucide-react'
import { GitHubIcon } from './BrandIcons.jsx'
import Reveal from './Reveal.jsx'

const spring = { stiffness: 180, damping: 22, mass: 0.6 }

/** A glass card that leans toward the pointer. A `badge` marks it as featured; `demo`, `metrics`, `link` and `repo` are optional. */
export default function ProjectCard({ title, children, stack, demo, badge, metrics, link, repo, wide = false, delay = 0 }) {
  const reduced = useReducedMotion()
  const rotateX = useSpring(useMotionValue(0), spring)
  const rotateY = useSpring(useMotionValue(0), spring)
  // How far the shadow falls, in px. On springs as well, so it glides after the pointer
  const shadowX = useSpring(useMotionValue(0), spring)
  const shadowY = useSpring(useMotionValue(0), spring)
  const [sx, sy] = [useMotionTemplate`${shadowX}px`, useMotionTemplate`${shadowY}px`]

  const lean = (e) => {
    spotlight(e)
    if (reduced || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const strength = wide ? 2.5 : 4.5
    // Where the pointer is from the middle, -1 to 1 each way
    const across = ((e.clientX - box.left) / box.width - 0.5) * 2
    const down = ((e.clientY - box.top) / box.height - 0.5) * 2
    rotateY.set(across * strength)
    rotateX.set(-down * strength)
    // The shadow falls away from the pointer
    shadowX.set(-across * 12)
    shadowY.set(-down * 14)
  }
  const rest = () => {
    for (const value of [rotateX, rotateY, shadowX, shadowY]) value.set(0)
  }

  return (
    // The wrapper holds still and takes the pointer, so the lean never feeds back into itself.
    <Reveal className={wide ? 'card-slot card-slot-wide' : 'card-slot'} delay={delay} onPointerMove={lean} onPointerLeave={rest}>
      <motion.article className={badge ? 'card project project-featured' : 'card project'} style={{ rotateX, rotateY, transformPerspective: 1100, ...(!reduced && { '--sx': sx, '--sy': sy }) }}>
        {demo && <div className="card-demo">{demo}</div>}
        <div className="card-copy">
          {badge && <p className="pill badge">{badge}</p>}
          <div className="project-title">
            <h3>{title}</h3>
            {(link || repo) && (
              <div className="project-links">
                {link && (
                  <a className="button project-link" href={link} target="_blank" rel="noopener noreferrer" aria-label={`Visit site: ${title} (opens in a new tab)`}>
                    Visit site
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                {repo && (
                  <a className="button project-link" href={repo} target="_blank" rel="noopener noreferrer" aria-label={`GitHub: ${title} code (opens in a new tab)`}>
                    <GitHubIcon />
                    GitHub
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
          {children}
          {metrics && (
            <ul className="metrics" aria-label="Key metrics">
              {metrics.map(({ value, label }) => (
                <li className="pill" key={label}><strong className="num">{value}</strong> {label}</li>
              ))}
            </ul>
          )}
          <ul className="stack" aria-label="Built with">
            {stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </motion.article>
    </Reveal>
  )
}
