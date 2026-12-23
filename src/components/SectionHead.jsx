import Reveal from './Reveal.jsx'

export default function SectionHead({ label, title, children }) {
  return (
    <Reveal className="section-head">
      <h2>
        <span className="label">{label}</span>
        {title}
      </h2>
      {children}
    </Reveal>
  )
}
