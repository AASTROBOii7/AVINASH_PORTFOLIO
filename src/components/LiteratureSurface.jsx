import { WHY } from '../data/poems.js'
import { SURFACE } from '../lib/useTeleport.js'
import Earth from './Earth.jsx'
import Podium from './Podium.jsx'

// The scene is drawn 1600 x 900 and cropped to the screen, keeping its middle and its ground.
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }

/** Ground lines, as heights across the scene. */
const far = (x) => 610 + 26 * Math.sin(x / 210 + 1) + 12 * Math.sin(x / 83)
const mid = (x) => 684 + 34 * Math.sin(x / 260 + 2.6) + 10 * Math.sin(x / 97 + 1)
const near = (x) => 782 + 26 * Math.sin(x / 330 + 0.4) + 8 * Math.sin(x / 120)
const line = (height, dy = 0, wobble = 0) => Array.from({ length: 201 }, (_, i) => {
  const x = i * 8
  return `${x} ${(height(x) + dy + (i % 2 ? wobble : -wobble) * (0.5 + 0.5 * Math.sin(i * 1.7 + dy))).toFixed(1)}`
}).join('L')
const ground = (height) => `M${line(height)}L1600 900L0 900Z`

/** The ground is written on: rows of handwriting that follow the dunes. */
const Writing = ({ height, rows, gap, size, opacity }) => (
  <g fill="none" stroke="#5a341f" strokeOpacity={opacity} strokeWidth={size * 0.5} strokeLinecap="round">
    {Array.from({ length: rows }, (_, i) => (
      <path key={i} d={`M${line(height, gap * (i + 1) * (1 + i * 0.12), size)}`} strokeDasharray={['70 22 38 20 104 26', '32 20 92 24 56 22', '116 26 48 22 24 20'][i % 3]} strokeDashoffset={i * 61} />
    ))}
  </g>
)

/** Mountains, except that they are shelves of enormous books. */
const books = []
for (let x = -20, i = 0; x < 1620; i++) {
  const w = 34 + noise(i) * 44
  const swell = 70 + 95 * (0.5 + 0.5 * Math.sin(x / 190 + 0.6))
  books.push({ x, w, h: swell + noise(i + 50) * 70, lean: noise(i + 90) > 0.82 ? 7 : 0, hue: ['#5a2f3a', '#3d3560', '#6b4329', '#2f4a5c', '#59395f', '#74502f'][Math.floor(noise(i + 20) * 6)] })
  x += w + 2
}

const Quill = ({ x, y, scale, delay }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className="lit-quill" style={{ animationDelay: `${delay}s` }}>
      <path d="M0 0C-4 -60 -34 -110 -30 -190C-26 -250 6 -290 40 -310C52 -250 50 -170 30 -110C20 -76 6 -50 0 0Z" fill="#cdbdf0" />
      <path d="M0 0C6 -90 14 -200 40 -310C52 -250 50 -170 30 -110C20 -76 6 -50 0 0Z" fill="#9a86cf" />
      <path d="M0 6C4 -90 14 -200 40 -310" fill="none" stroke="#46306b" strokeWidth="4" strokeLinecap="round" />
      <path d="M-29 -170L6 -150M-24 -120L4 -104M46 -190L20 -172" stroke="#46306b" strokeOpacity="0.4" strokeWidth="2.5" />
    </g>
  </g>
)

/** The scene is a stack of these. What sways has its own, so the dunes are painted only once. */
const Sheet = ({ children }) => <svg className="lit-sheet" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">{children}</svg>

const PAGES = [[8, 30, 1], [23, 62, 0.7], [39, 16, 0.6], [52, 44, 0.85], [63, 20, 1.1], [80, 50, 0.75], [92, 26, 0.95]]

const Scene = () => (
  <div className="lit-scene" aria-hidden="true">
    <div className="lit-moon"><Earth /></div>
    <Sheet>
      <defs>
        <linearGradient id="srf-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9693f" stopOpacity="0" /><stop offset="1" stopColor="#e8935a" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="srf-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d79a62" /><stop offset="0.5" stopColor="#9a6240" /></linearGradient>
        <linearGradient id="srf-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6b67c" /><stop offset="0.7" stopColor="#a56d43" /></linearGradient>
        <linearGradient id="srf-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0cb95" /><stop offset="1" stopColor="#a87248" /></linearGradient>
        <linearGradient id="srf-ink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a3f9c" /><stop offset="1" stopColor="#0c0e2e" /></linearGradient>
      </defs>
      <g>
        {books.map(({ x, w, h, lean, hue }) => (
          <g key={x} transform={`rotate(${lean} ${x} 660)`}>
            <rect x={x} y={660 - h} width={w} height={h} rx="3" fill={hue} />
            <path d={`M${x + 5} ${660 - h + 16}h${w - 10}M${x + 5} ${660 - h + 24}h${w - 10}M${x + 5} 596h${w - 10}`} stroke="#ffcf8a" strokeOpacity="0.55" strokeWidth="2.5" />
            <rect x={x} y={660 - h} width="5" height={h} fill="#fff" fillOpacity="0.12" />
          </g>
        ))}
      </g>
      <rect y="420" width="1600" height="240" fill="url(#srf-haze)" />
      <path d={ground(far)} fill="url(#srf-far)" />
      <Writing height={far} rows={3} gap={16} size={2.4} opacity={0.4} />
    </Sheet>
    <Sheet>
      <Quill x={250} y={672} scale={0.62} delay={-1} />
      <Quill x={905} y={650} scale={0.42} delay={-2.4} />
      <Quill x={1460} y={690} scale={0.78} delay={-0.4} />
    </Sheet>
    <Sheet>
      <path d={ground(mid)} fill="url(#srf-mid)" />
      <Writing height={mid} rows={4} gap={22} size={3.4} opacity={0.45} />
      {/* A river of ink */}
      <path d="M760 676C700 700 860 716 800 742C740 768 560 772 600 806C630 832 500 860 470 900H700C720 862 800 836 760 806C730 780 900 768 910 738C916 712 800 700 790 676Z" fill="url(#srf-ink)" />
      <path d="M792 706C850 720 850 736 800 752M640 800C690 820 640 850 600 880" fill="none" stroke="#aeb8ff" strokeOpacity="0.6" strokeWidth="3.5" strokeLinecap="round" />
      <path d={ground(near)} fill="url(#srf-near)" />
      <Writing height={near} rows={4} gap={26} size={4.6} opacity={0.5} />
    </Sheet>
    <Sheet>
      <Quill x={60} y={850} scale={1.05} delay={-1.7} />
    </Sheet>
    {PAGES.map(([left, top, scale], i) => (
      <span key={left} className="lit-page" style={{ left: `${left}%`, top: `${top}%`, scale, animationDelay: `${-i * 2.3}s`, animationDuration: `${11 + (i % 3) * 3}s` }}>
        <svg viewBox="0 0 40 50"><path d="M3 5L34 1L38 9L36 47L5 49Z" fill="#fff1d6" /><path d="M10 14L30 12M10 22L31 20M11 30L28 28M11 38L30 36" stroke="#6b4a35" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" /></svg>
      </span>
    ))}
  </div>
)

/** Where the travel page touches down: why poetry, and the teleporter into the poems. */
export default function LiteratureSurface({ stage, teleport }) {
  const first = `${SURFACE}/1`
  const go = (e) => {
    document.getElementById('literature').scrollIntoView({ block: 'end' }) // so the light rises from the podium
    teleport(e, first)
  }
  return (
    <section id="literature" className="lit lit-land">
      <Scene />
      <div className="wrap">
        <div className="lit-why">
          <p className="label">Poems I’ve written</p>
          <h2>Why <span className="accent">poetry?</span></h2>
          {WHY.map((text) => <p key={text}>{text}</p>)}
        </div>
      </div>
      <Podium href={first} hint="Step into my poems" beaming={stage === 'out'} onClick={go} />
    </section>
  )
}
