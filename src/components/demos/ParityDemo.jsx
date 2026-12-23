import { useState } from 'react'

const data = [1, 0, 1, 1, 0, 0, 1]
const sent = [...data, data.reduce((a, b) => a ^ b)] // even parity
const noise = [0.86, 0.94, 0.78, 1, 0.84, 0.98, 0.9, 0.8]

/** Flip bits in transit and watch the parity check catch (or miss) them. */
export default function ParityDemo() {
  const [flipped, setFlipped] = useState([])
  const received = sent.map((bit, i) => (flipped.includes(i) ? bit ^ 1 : bit))
  const syndrome = received.reduce((a, b) => a ^ b)
  const toggle = (i) => setFlipped((f) => (f.includes(i) ? f.filter((n) => n !== i) : [...f, i]))

  let verdict = 'Select any sample to flip it in transit'
  if (syndrome) verdict = 'Error detected'
  else if (flipped.length) verdict = 'An even number of errors slips past'

  return (
    <div className="demo parity">
      <div className="stems">
        {received.map((bit, i) => (
          <button
            key={i}
            type="button"
            className="stem"
            data-bit={bit}
            data-flipped={flipped.includes(i)}
            aria-pressed={flipped.includes(i)}
            aria-label={`Flip ${i === 7 ? 'the parity bit' : `bit ${i + 1}`}, received as ${bit}`}
            onClick={() => toggle(i)}
          >
            <span className="stem-line" style={{ '--level': (bit ? -1 : 1) * noise[i] }} />
            <span className="stem-dot" style={{ '--level': (bit ? -1 : 1) * noise[i] }} />
            <span className="stem-bit num">{bit}</span>
          </button>
        ))}
      </div>
      <p className="parity-out" data-error={syndrome === 1} aria-live="polite">
        <span className="num">Syndrome {syndrome}</span>
        <span>{verdict}</span>
      </p>
    </div>
  )
}
