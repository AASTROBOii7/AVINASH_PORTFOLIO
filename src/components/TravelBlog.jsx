import { REGIONS } from '../data/travel.js'
import Globe from './Globe.jsx'
import LiteratureSurface from './LiteratureSurface.jsx'
import SpacePage from './SpacePage.jsx'
import Underground from './Underground.jsx'

const states = REGIONS[0].places.length
const countries = 1 + REGIONS.slice(1).reduce((sum, r) => sum + r.places.length, 0)

const PORTFOLIO = { href: '#about', label: 'Back to Portfolio' }

const NOTE = (
  <>
    <h2>We only get one life. <span className="accent">Travel beyond what you expect.</span></h2>
    <p>
      Go past the plan, the postcard view and the places you already know. Somewhere between a wrong turn and a
      stranger’s kindness, the world gets bigger and your worries get smaller.
    </p>
    <p>
      Every pin on this globe is a place I’ve stood in. What I carry home is a new way of looking at the next one and
      there is always a next one.
    </p>
  </>
)

/** The globe, and further down the ground of Literature and what is buried in it. `arriving`: the ship is still landing its Earth on this page's globe. */
export default function TravelBlog({ arriving }) {
  return (
    <SpacePage title="Places I’ve Been" back={PORTFOLIO} className="travel-down">
      <div className="wrap">
        <Globe regions={REGIONS} still={arriving} note={NOTE}>
          <p className="label">Beyond everything here are</p>
          <h1>Places I’ve <span className="accent">Been</span></h1>
          <p className="travel-intro">
            {countries} countries and {states} states and union territories across India.
          </p>
        </Globe>
      </div>
      <LiteratureSurface />
      <Underground />
    </SpacePage>
  )
}
