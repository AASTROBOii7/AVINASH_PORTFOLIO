// The boy who falls through the intro and catches the ship: drawn from the side, facing right, and jointed so that
// he can move (see lib/boy.js).
// His hips are at 0, 0 in the middle of a 400 x 400 sheet, and every limb hangs straight down until posed.

/** A tapered limb of a given length, round at both ends. */
const limb = (length, top, bottom) => `M${-top / 2} 0A${top / 2} ${top / 2} 0 0 1 ${top / 2} 0L${bottom / 2} ${length}A${bottom / 2} ${bottom / 2} 0 0 1 ${-bottom / 2} ${length}Z`

const Arm = ({ side, skin, sleeve }) => (
  <g transform="translate(-1 -71)">
    <g data-joint={`${side}Shoulder`}>
      <path d={limb(36, 14, 12)} fill={skin} />
      <g transform="translate(0 36)">
        <g data-joint={`${side}Elbow`}>
          <path d={limb(31, 12, 8.5)} fill={skin} />
          <path d="M-5 28C-7 36 -5 43 0 44C5 44 7 38 5 28Z" fill={skin} />
        </g>
      </g>
      <path d={limb(21, 21, 20)} fill={sleeve} />
    </g>
  </g>
)

const Leg = ({ side, skin, shorts, shoe }) => (
  <g data-joint={`${side}Hip`}>
    <path d={limb(45, 20, 15)} fill={skin} />
    <g transform="translate(0 45)">
      <g data-joint={`${side}Knee`}>
        <path d={limb(42, 15, 9.5)} fill={skin} />
        <path d="M-7 36C-2 39 4 39 7 36C9 42 21 44 22 51C22 54 20 55 17 55H-6C-10 55 -10 44 -7 36Z" fill={shoe} />
      </g>
    </g>
    <path d={limb(33, 29, 25)} fill={shorts} />
  </g>
)

export default function Boy() {
  return (
    <svg viewBox="-200 -200 400 400" className="boy" aria-hidden="true">
      <defs>
        <linearGradient id="boy-shirt" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#fbfbfe" /><stop offset="1" stopColor="#b3badf" />
        </linearGradient>
      </defs>
      <g data-joint="torso"><Arm side="far" skin="#767db0" sleeve="#8e95c4" /></g>
      <Leg side="far" skin="#767db0" shorts="#3d4270" shoe="#8e95c4" />
      <Leg side="near" skin="#c3c9ea" shorts="#666dae" shoe="#f7f7fb" />
      <g data-joint="torso">
        <path d="M-7 -98H8L9 -74H-9Z" fill="#a4abd6" />
        <g transform="translate(0 -92)">
          <g data-joint="head">
            {/* Face, with a small nose, then the ear and the hair */}
            <path d="M-23 -30C-23 -48 -10 -57 5 -57C20 -57 29 -46 29 -33C32 -28 35 -25 33 -22C32 -20 30 -20 29 -19C28 -8 19 -1 7 -1C-10 -1 -23 -12 -23 -30Z" fill="#d6dbf3" />
            <ellipse cx="20" cy="-29" rx="2.4" ry="3.8" fill="#2c2f4e" />
            <circle cx="-4" cy="-25" r="5.5" fill="#aab1da" />
            <path d="M29 -41C16 -38 6 -41 2 -39C-2 -36 -3 -33 -8 -32C-13 -29 -13 -18 -17 -10C-28 -20 -31 -38 -21 -51C-9 -65 24 -65 29 -41Z" fill="#4a4e78" />
            <g transform="translate(0 -52)">
              <path data-joint="hair" d="M-23 6C-30 0 -32 -8 -31 -15C-26 -9 -21 -8 -17 -8C-18 -15 -15 -21 -10 -25C-9 -17 -5 -12 0 -10C2 -16 7 -20 14 -21C12 -13 18 -4 24 4Z" fill="#4a4e78" />
            </g>
          </g>
        </g>
        <path d="M-9 -85C-19 -83 -24 -68 -23 -46C-23 -26 -23 -10 -26 7C-10 14 11 14 24 7C22 -8 22 -26 21 -46C20 -68 17 -83 8 -85C3 -82 -4 -82 -9 -85Z" fill="url(#boy-shirt)" />
        <Arm side="near" skin="#c3c9ea" sleeve="#dfe3f6" />
      </g>
    </svg>
  )
}
