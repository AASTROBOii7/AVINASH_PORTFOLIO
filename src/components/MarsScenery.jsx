// The land and sky around the rover. 100 units are one of the rover's metres, and (285, 318) is the spot it stands on:
// the box below is what its camera is sure to show, and the drawing runs on past it on every side.
const BOX = '0 0 570 400'

const FAR = 'M-500 226L-380 222L-350 204L-262 202L-236 223L-120 228L-60 214L-20 212L8 226L110 229L150 217L214 216L238 229L330 230L372 206L392 205L404 190L470 189L484 207L520 209L548 228L700 226L742 200L850 198L884 222L1400 228'
const NEAR = 'M-500 250L-90 249L-40 240L60 246L180 250L330 248L440 246L476 226L488 196L500 190L512 128L526 120L624 118L636 131L644 176L660 184L676 226L704 238L800 244L842 214L856 170L868 164L960 163L974 178L990 222L1030 242L1400 248'
const STRATA = [
  'M509 142H637M505 158L641 156M501 176L644 174M490 200L664 198M484 214L670 212',
  'M853 182H974M848 200L984 198M842 216L988 214',
  'M402 196H474M388 208L484 207',
]
const SHADE = 'M600 121L606 176M612 121L618 180M624 120L630 178M634 190L644 224M646 190L656 226M940 166L948 214M952 166L962 218'
const DUNES = [
  'M-300 420Q-120 398 40 414T330 418T640 406T1100 420',
  'M-300 442Q-60 424 120 440T470 438T820 430T1200 444',
  'M-200 468Q20 450 210 466T600 462T1100 470',
  'M-100 494Q140 478 330 492T760 488T1200 496',
  'M640 300Q760 288 860 300T1200 298', 'M600 340Q740 326 880 340T1200 336', 'M620 376Q760 364 900 376T1200 372',
]
const CRATERS = [[118, 446, 46, 11], [452, 462, 62, 14], [700, 318, 54, 11], [842, 404, 76, 17], [300, 484, 26, 6]]

/** `scene` gets the custom property --at from the rover: 0 to 1 while it is built, up to 2 while it drives. */
export default function MarsScenery({ scene }) {
  return (
    <div className="mars" ref={scene}>
      <svg className="mars-land" viewBox={BOX} fill="none">
        <defs>
          <linearGradient id="mars-land" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="500">
            <stop offset="0" stopColor="var(--terracotta)" stopOpacity="0.2" />
            <stop offset="0.4" stopColor="var(--terracotta)" stopOpacity="0.13" />
            <stop offset="1" stopColor="var(--terracotta)" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="mars-hills" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="300">
            <stop offset="0" stopColor="var(--terracotta)" stopOpacity="0.15" />
            <stop offset="1" stopColor="var(--terracotta)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g>
          <circle cx="455" cy="26" r="40" fill="var(--terracotta)" fillOpacity="0.13" stroke="none" />
          {[40, 52, 66, 82].map((r, i) => <circle key={r} cx="455" cy="26" r={r} stroke="var(--terracotta)" strokeOpacity={0.4 - i * 0.09} strokeDasharray={i ? '2 5' : undefined} />)}
        </g>

        <g><path d={`${FAR}V300H-500Z`} fill="url(#mars-hills)" stroke="none" /><path d={FAR} strokeOpacity="0.3" /><path d={STRATA[2]} strokeOpacity="0.16" /></g>
        <g>
          <path d={`${NEAR}V560H-500Z`} fill="url(#mars-land)" stroke="none" />
          <path d={NEAR} strokeOpacity="0.5" />
          <path d={`${STRATA[0]}${STRATA[1]}`} strokeOpacity="0.24" />
          <path d={SHADE} strokeOpacity="0.2" />
        </g>

        <g>
          {DUNES.map((d) => <path key={d} d={d} strokeOpacity="0.2" />)}
          {CRATERS.map(([x, y, rx, ry]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="var(--terracotta)" fillOpacity="0.1" strokeOpacity="0.38" />
              <path d={`M${x - rx * 0.78} ${y - ry * 0.1}A${rx * 0.8} ${ry * 0.75} 0 0 0 ${x + rx * 0.78} ${y - ry * 0.1}`} strokeOpacity="0.24" />
            </g>
          ))}
        </g>
      </svg>
      {/* Apart from the rest, so that only this little is drawn again as it moves */}
      <svg viewBox={BOX} fill="none">
        <path className="mars-orbit" d="M-60 101A470 470 0 0 1 630 101" />
        <g className="mars-orbiter">
          <g transform="translate(285 -50)">
            <path d="M-34 -5H-10V5H-34ZM10 -5H34V5H10ZM-26 -5V5M-18 -5V5M18 -5V5M26 -5V5" fill="var(--blueprint)" fillOpacity="0.16" />
            <rect x="-8" y="-8" width="16" height="16" rx="2" fill="var(--bg)" />
            <path d="M-10 0H-8M8 0H10M0 8V13M-7 19A7 7 0 0 1 7 19Z" fill="var(--bg)" />
          </g>
        </g>
      </svg>
    </div>
  )
}
