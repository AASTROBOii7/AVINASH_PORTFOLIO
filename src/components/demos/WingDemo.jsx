import { useMemo, useState } from 'react'
import { streamline, wingOutline } from '../../lib/airflow.js'

const path = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 50).toFixed(1)} ${(-y * 50).toFixed(1)}`).join('')

/** The hero's wing in miniature, with a slider for the angle of attack. */
export default function WingDemo() {
  const [angle, setAngle] = useState(6)
  const { lines, wing } = useMemo(() => {
    const a = (angle * Math.PI) / 180
    return {
      lines: Array.from({ length: 13 }, (_, i) => path(streamline(-6, (i - 6 + 0.37) * 0.36, 5.5, a).points)),
      wing: `${path(wingOutline(a))}Z`,
    }
  }, [angle])

  return (
    <div className="demo wing-demo">
      <svg viewBox="-115 -100 230 200" role="img" aria-label={`Air flowing around a wing tilted ${angle} degrees`}>
        {lines.map((d, i) => <path key={i} d={d} className="wing-air" />)}
        <path d={wing} className="wing-body" />
      </svg>
      <label className="wing-control">
        <span>Angle of attack</span>
        <input type="range" min="-5" max="13" step="0.5" value={angle} aria-valuetext={`${angle} degrees`} onChange={(e) => setAngle(Number(e.target.value))} />
        <span className="num">{angle.toFixed(1)}°</span>
      </label>
    </div>
  )
}
