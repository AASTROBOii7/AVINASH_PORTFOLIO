import { PLANETS } from '../data/planets.js'
import Planet from './Planet.jsx'
import Ship from './Ship.jsx'
import SpacePage from './SpacePage.jsx'

const PORTFOLIO = { href: '#about', label: 'Back to Portfolio' }

/** Pick a planet. `still` holds the ship in place while the ride docks on it; `leaving` is the planet just chosen. */
export default function Planets({ still, leaving, onChoose }) {
  return (
    <SpacePage title="Know Me Better" back={PORTFOLIO} className="hub" data-leaving={leaving} inert={Boolean(leaving)}>
      <div className="hub-head">
        <p className="label">Know me better</p>
        <h1>Where to <span className="accent">next?</span></h1>
        <p className="travel-intro">Five small worlds, one for each side of me. Pick one and the ship will take you there.</p>
      </div>
      <div className="hub-space">
        <svg className="hub-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M9 27C13 62 18 72 26 72S41 31 50 31S66 72 74 72S87 62 91 27" />
        </svg>
        <div className="hub-ship" data-still={still || undefined} aria-hidden="true"><Ship /></div>
        {PLANETS.map((planet) => (
          <a key={planet.id} className="hub-planet" href={planet.href} data-planet={planet.id} data-chosen={leaving === planet.id || undefined} onClick={(e) => onChoose(e, planet)}>
            <span className="hub-body"><Planet id={planet.id} /></span>
            <span className="hub-name">{planet.name}</span>
            <span className="hub-line">{planet.line}</span>
          </a>
        ))}
      </div>
    </SpacePage>
  )
}
