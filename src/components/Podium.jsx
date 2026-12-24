/** The teleporter: a push button on a stone podium. It keeps its place wherever it leads. */
export default function Podium({ href, hint, beaming, onClick }) {
  return (
    <a className="podium" href={href} aria-label={`Teleport: ${hint}`} data-beaming={beaming || undefined} onClick={onClick}>
      <span className="podium-hint" aria-hidden="true">{hint}</span>
      <svg viewBox="0 0 240 290" aria-hidden="true">
        <defs>
          <linearGradient id="pod-stone" x1="0" x2="1">
            <stop offset="0" stopColor="#8d93b8" /><stop offset="0.35" stopColor="#5a6089" /><stop offset="1" stopColor="#20233f" />
          </linearGradient>
          <linearGradient id="pod-top" x1="0" x2="1">
            <stop offset="0" stopColor="#c3c8e6" /><stop offset="1" stopColor="#4a4f78" />
          </linearGradient>
          <radialGradient id="pod-button" cx="0.35" cy="0.2" r="0.95">
            <stop offset="0" stopColor="#f2feff" /><stop offset="0.3" stopColor="#7cecfb" /><stop offset="0.75" stopColor="#1f9fc4" /><stop offset="1" stopColor="#0b4a70" />
          </radialGradient>
          <radialGradient id="pod-glow"><stop offset="0" stopColor="#5be0f5" stopOpacity="0.75" /><stop offset="1" stopColor="#5be0f5" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx="120" cy="270" rx="116" ry="18" fill="#05050c" fillOpacity="0.5" />
        <path d="M30 246V262C30 276 210 276 210 262V246Z" fill="url(#pod-stone)" />
        <ellipse cx="120" cy="246" rx="90" ry="15" fill="url(#pod-top)" />
        <path d="M68 118L56 244C56 256 184 256 184 244L172 118Z" fill="url(#pod-stone)" />
        <path d="M92 130L84 247M148 130L156 247" stroke="#1b1e38" strokeOpacity="0.45" strokeWidth="3" />
        <path d="M40 92V110C40 130 200 130 200 110V92Z" fill="url(#pod-stone)" />
        <ellipse cx="120" cy="92" rx="80" ry="19" fill="url(#pod-top)" />
        <ellipse className="podium-glow" cx="120" cy="82" rx="112" ry="62" fill="url(#pod-glow)" />
        <ellipse cx="120" cy="91" rx="56" ry="13" fill="#12152c" stroke="#5be0f5" strokeWidth="2.5" />
        <path className="podium-button" d="M78 90C78 56 96 44 120 44S162 56 162 90C162 101 78 101 78 90Z" fill="url(#pod-button)" />
        <text x="120" y="190" textAnchor="middle" fill="#9cf0fd" fontSize="17" fontWeight="600" letterSpacing="2.5" textLength="88">TELEPORT</text>
      </svg>
    </a>
  )
}
