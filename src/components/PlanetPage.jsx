import Planet from './Planet.jsx'
import SpacePage from './SpacePage.jsx'

/** The page of a planet that has nothing on it yet. */
export default function PlanetPage({ planet, arriving }) {
  return (
    <SpacePage title={planet.name} arriving={arriving}>
      <div className="globe-stage">
        <div className="globe-copy">
          <p className="label">Welcome to planet</p>
          <h1><span className="accent">{planet.name}</span></h1>
          <p className="travel-intro">{planet.intro}</p>
        </div>
        <div className="world page-planet"><Planet id={planet.id} /></div>
      </div>
      <div className="world-body world-soon">
        <h2>Still being explored</h2>
        <p>This planet is taking shape. Come back soon.</p>
      </div>
    </SpacePage>
  )
}
