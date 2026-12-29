import Reveal from './Reveal.jsx'

/** `accent` is the part of the title to pick out in the accent colour. */
export default function SectionHead({ index, label, title, accent, children }) {
  const [before, after] = accent ? title.split(accent) : [title]
  return (
    <Reveal className="section-head">
      <h2>
        <span className="label"><span className="label-index num">{index} /</span> {label}</span>
        {before}
        {accent && <span className="accent">{accent}</span>}
        {after}
      </h2>
      {children}
    </Reveal>
  )
}
