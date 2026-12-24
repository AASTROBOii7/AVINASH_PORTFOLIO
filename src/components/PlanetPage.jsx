import { POEMS } from '../data/poems.js'
import Planet from './Planet.jsx'
import SpacePage from './SpacePage.jsx'

function Poem({ poem }) {
  const picture = poem.background && { backgroundImage: `url("${import.meta.env.BASE_URL}${poem.background}")` }
  return (
    <article className="poem" style={picture || undefined}>
      <h2>{poem.title}</h2>
      {poem.date && <p className="poem-date">{poem.date}</p>}
      <p className="poem-text">{poem.text}</p>
    </article>
  )
}

const Soon = ({ title, children }) => (
  <div className="world-soon">
    <h2>{title}</h2>
    <p>{children}</p>
  </div>
)

/** The page on every planet but Earth. */
export default function PlanetPage({ planet, arriving }) {
  const poems = planet.id === 'literature' ? POEMS : []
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
      <div className="world-body">
        {poems.map((poem) => <Poem key={poem.title} poem={poem} />)}
        {!poems.length && (planet.id === 'literature'
          ? <Soon title="The first poems are on their way">Come back soon to read them here.</Soon>
          : <Soon title="Still being explored">This planet is taking shape. Come back soon.</Soon>)}
      </div>
    </SpacePage>
  )
}
