// The shape of a Gulfstream G700, in metres: nose at x = 0 pointing along -x, y up, port side at +z.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, LatheGeometry, Vector2, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const CENTRE = [16.6, 0.7, 0]
const BODY = 31.6 // the fuselage alone; the tailplane reaches 33.4
const NOSE = 6.2
const TAIL = 20.5
const RADIUS = 1.36
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const mix = (a, b, t) => a + (b - a) * t

/* Fuselage ----------------------------------------------------------------- */

const radius = (x) => {
  if (x < NOSE) return RADIUS * (1 - (1 - x / NOSE) ** 2) ** 0.7
  if (x > TAIL) return RADIUS * (1 - 0.86 * ((x - TAIL) / (BODY - TAIL)) ** 1.75)
  return RADIUS
}
/** How far the middle of the tube sits above its straight line: the nose droops, the tail sweeps up. */
const rise = (x) => (x < NOSE ? -0.5 * (1 - x / NOSE) ** 2 : x > TAIL ? 0.85 * ((x - TAIL) / (BODY - TAIL)) ** 1.7 : 0)
/** A point on the skin: phi is measured from the top, positive to port. */
const skin = (x, phi, out = 0) => [x, rise(x) + (radius(x) + out) * Math.cos(phi), (radius(x) + out) * Math.sin(phi)]

/** A profile of [x, radius] turned about the x axis. */
function lathe(profile, centre = () => 0, segments = 56) {
  const geometry = new LatheGeometry(profile.map(([x, r]) => new Vector2(Math.max(r, 0.0001), x)), segments)
  for (const name of ['position', 'normal']) {
    const a = geometry.attributes[name]
    for (let i = 0; i < a.count; i++) {
      const [x, y, z] = [a.getY(i), a.getZ(i), a.getX(i)]
      a.setXYZ(i, x, name === 'position' ? y + centre(x) : y, z)
    }
  }
  return geometry
}

const stations = [...range(26, (i) => NOSE * (i / 26) ** 1.8), ...range(8, (i) => mix(NOSE, TAIL, i / 8)), ...range(21, (i) => mix(TAIL, BODY, i / 20))]

/** A piece of the skin, lifted just clear of it. at(u, v) gives its x and phi. */
function patch(at, nu, nv, out = 0.012) {
  const position = []
  const normal = []
  const index = []
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const [x, phi] = at(i / nu, j / nv)
      position.push(...skin(x, phi, out))
      normal.push(0, Math.cos(phi), Math.sin(phi))
      if (i < nu && j < nv) {
        const n = i * (nv + 1) + j
        index.push(n, n + 1, n + nv + 1, n + 1, n + nv + 2, n + nv + 1)
      }
    }
  }
  return solid(position, index, normal)
}

/** Builds a geometry, making sure that its faces look outward. */
function solid(position, index, normal) {
  const p = (i) => new Vector3(...position.slice(i * 3, i * 3 + 3))
  let facing = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [p(index[i]), p(index[i + 1]), p(index[i + 2])]
    // For an open patch, against its own normals; for a closed body, by the volume it holds
    facing += normal ? b.sub(a).cross(c.sub(a)).dot(new Vector3(...normal.slice(index[i] * 3, index[i] * 3 + 3))) : a.dot(b.cross(c))
  }
  if (facing < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]]
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setIndex(index)
  if (normal) geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  else geometry.computeVertexNormals()
  return geometry
}

const bothSides = (make) => mergeGeometries([make(1), make(-1)])

// Ten to a side, twenty in all
const windows = bothSides((side) => mergeGeometries(range(10, (i) => {
  const x0 = 7.9 + i * 1.32
  const oval = new CircleGeometry(1, 28)
  const p = oval.attributes.position
  for (let k = 0; k < p.count; k++) p.setXYZ(k, ...skin(x0 + side * p.getX(k) * 0.36, side * (1.27 - p.getY(k) * 0.19), 0.02))
  return oval
})))

// Windshield panels: corners as [x, phi], going round
const PANES = [
  [[2.05, 0.05], [3.2, 0.05], [3.4, 0.47], [2.3, 0.66]],
  [[2.36, 0.74], [3.45, 0.54], [4.15, 0.72], [3.15, 1.12]],
  [[3.3, 1.13], [4.25, 0.77], [4.85, 0.92], [4.6, 1.16]],
]
const cockpit = bothSides((side) => mergeGeometries(PANES.map(([a, b, c, d]) => patch((u, v) => [0, 1].map((k) => (k ? side : 1) * mix(mix(a[k], b[k], u), mix(d[k], c[k], u), v)), 8, 8, 0.02))))

// A band of colour below the windows, lifting toward the tail
const waist = (x) => 1.86 - 0.62 * Math.max(0, (x - 17) / 14) ** 1.6
const band = (from, to, x0, x1) => bothSides((side) => patch((u, v) => { const x = mix(x0, x1, u); return [x, side * mix(from(x), to(x), v)] }, 70, 6))
const belly = band(waist, () => Math.PI, 0.02, BODY)
const stripe = band((x) => waist(x) - 0.1, (x) => waist(x) - 0.045, 1.2, BODY)

/* Wings and tail ------------------------------------------------------------ */

// Half of a wing section: how far along the chord, and how high. Flat on top and curled under at the back, as supercritical wings are.
const ALONG = range(13, (i) => (1 - Math.cos((i / 12) * Math.PI)) / 2)
const thick = (u) => 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u ** 2 + 0.2843 * u ** 3 - 0.1036 * u ** 4)
const camber = (u) => 0.012 * Math.sin(Math.PI * u ** 2.2)
const RING = [...ALONG.toReversed().map((u) => [u, 1]), ...ALONG.slice(1, -1).map((u) => [u, -1])]
const onSection = ({ at: [x, y, z], chord, t, up: [uy, uz], flat }, u, side, out = 0) => {
  const h = chord * ((flat ? 0 : camber(u)) + side * thick(u) * t) + side * out
  return [x + chord * u, y + uy * h, z + uz * h]
}

/** A skin stretched over a row of sections, closed at both ends. */
function loft(sections) {
  const n = RING.length
  const position = sections.flatMap((s) => RING.flatMap(([u, side]) => onSection(s, u, side)))
  const index = []
  for (let s = 0; s < sections.length - 1; s++) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [s * n + i, s * n + ((i + 1) % n)]
      index.push(a, b, a + n, b, b + n, a + n)
    }
  }
  const last = (sections.length - 1) * n
  for (let i = 1; i < n - 1; i++) index.push(0, i + 1, i, last, last + i, last + i + 1)
  return solid(position, index)
}

// Wing sections from the root out, then curling up into the winglet
const wing = (side) => {
  const flat = [[0.6, 11.3, 8.1, 0.125], [1.5, 11.95, 7.2, 0.12], [5.6, 15.0, 4.75, 0.11], [10, 18.05, 3.35, 0.1], [14, 20.85, 2.15, 0.095]]
    .map(([z, x, chord, t]) => ({ at: [x, -0.98 + z * 0.055, z * side], chord, t, up: [1, 0] }))
  const tip = flat.at(-1)
  const curl = range(9, (i) => {
    const k = (i + 1) / 9
    const bend = Math.min(1, k * 1.9) * 1.32 // radians from level
    return { k, bend }
  })
  let [, y, z] = [0, tip.at[1], 14]
  const winglet = curl.map(({ k, bend }) => {
    y += Math.sin(bend) * 0.3
    z += Math.cos(bend) * 0.3
    return { at: [20.85 + 2.3 * k, y, z * side], chord: mix(2.15, 0.75, k ** 0.8), t: 0.085, up: [Math.cos(bend), -Math.sin(bend) * side] }
  })
  return { flat, winglet: [tip, ...winglet] }
}
const wings = [wing(1), wing(-1)]
const fin = [[0.7, 21.6, 9.4, 0.05], [1.45, 24.3, 6.5, 0.085], [2.4, 25.5, 5.5, 0.095], [5.45, 28.75, 3.75, 0.09]].map(([y, x, chord, t]) => ({ at: [x, y, 0], chord, t, up: [0, 1], flat: true }))
const tailplane = (side) => [[0, 28.95, 3.5], [0.5, 29.2, 3.3], [5.3, 32.05, 1.35]].map(([z, x, chord]) => ({ at: [x, 5.5 - z * 0.02, z * side], chord, t: 0.085, up: [1, 0], flat: true }))

/* Engines -------------------------------------------------------------------- */

const ENGINE = [20.9, 0.72, 2.62]
const place = (geometry, side) => geometry.translate(ENGINE[0], ENGINE[1], ENGINE[2] * side)
const cowl = [[0.16, 0.8], [0.05, 0.84], [0, 0.89], [0.04, 0.95], [0.2, 1.0], [0.7, 1.07], [1.6, 1.1], [2.8, 1.06], [4, 0.92], [5.1, 0.7], [5.35, 0.64]]
const engines = {
  cowls: bothSides((s) => place(lathe(cowl, undefined, 48), s)),
  lips: bothSides((s) => place(lathe([[0.17, 0.795], [0.05, 0.835], [-0.015, 0.89], [0.03, 0.962], [0.24, 1.022]], undefined, 48), s)),
  // The dark throat behind each lip, and the hot end
  throats: bothSides((s) => place(mergeGeometries([lathe([[1.15, 0.001], [1.15, 0.76], [0.16, 0.8]], undefined, 48), lathe([[5.35, 0.64], [4.7, 0.56], [4.7, 0.001]], undefined, 48)]), s)),
  hubs: bothSides((s) => place(mergeGeometries([lathe([[0.62, 0.001], [0.72, 0.1], [1.14, 0.25]], undefined, 24), lathe([[4.7, 0.36], [5.4, 0.24], [5.95, 0.001]], undefined, 24)]), s)),
  blades: bothSides((s) => place(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(range(24, (i) => {
    const a = (i / 24) * Math.PI * 2
    return [1.1, 0.25 * Math.cos(a), 0.25 * Math.sin(a), 1.02, 0.75 * Math.cos(a + 0.3), 0.75 * Math.sin(a + 0.3)]
  }).flat(), 3)), s)),
  pylons: bothSides((s) => loft([1, 1.9].map((z) => ({ at: [22, 0.62 + (z - 1) * 0.05, z * s], chord: 3.9, t: 0.09, up: [1, 0], flat: true })))),
}

/* Ink ------------------------------------------------------------------------ */

const segments = (points) => points.slice(1).flatMap((p, i) => [...points[i], ...p])
const hoop = (x, from = -Math.PI, to = Math.PI) => segments(range(49, (i) => skin(x, mix(from, to, i / 48), 0.015)))
const hinge = (sections, u, sides = [1, -1]) => sides.flatMap((side) => segments(sections.map((s) => onSection(s, u, side, 0.015))))
const across = (section, from, to) => [1, -1].flatMap((side) => segments(range(5, (i) => onSection(section, mix(from, to, i / 4), side, 0.015))))
const door = [[5.75, 0.95], [6.7, 0.95], [6.7, 1.8], [5.75, 1.8], [5.75, 0.95]]
const marks = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([
  ...hoop(0.95), ...hoop(5.3), ...hoop(20.5), ...hoop(27.4),
  ...door.slice(1).flatMap(([x, phi], i) => segments(range(9, (k) => skin(mix(door[i][0], x, k / 8), mix(door[i][1], phi, k / 8), 0.02)))),
  // Flaps, ailerons and slats, then the elevators and rudder
  ...wings.flatMap(({ flat }) => [...hinge(flat.slice(1), 0.76), ...hinge(flat.slice(1), 0.12, [1]), ...flat.slice(2).flatMap((s) => across(s, 0.76, 1))]),
  ...[1, -1].flatMap((side) => hinge(tailplane(side).slice(1), 0.7)),
  ...hinge(fin.slice(1), 0.72),
], 3))

export const parts = {
  fuselage: lathe(stations.map((x) => [x, radius(x)]), rise),
  belly, stripe, windows, cockpit, marks,
  // Where the wings pass beneath the cabin
  fairing: lathe(range(25, (i) => { const k = i / 24; return [10.2 + k * 10.6, 1.12 * Math.sin(Math.PI * k) ** 0.6] }), () => -0.62),
  wings: mergeGeometries(wings.map(({ flat }) => loft(flat))),
  winglets: mergeGeometries(wings.map(({ winglet }) => loft(winglet))),
  fin: loft(fin),
  tailplane: bothSides((side) => loft(tailplane(side))),
  bullet: lathe(range(17, (i) => { const k = i / 16; return [28.5 + k * 4.6, 0.24 * Math.sin(Math.PI * k ** 0.7) ** 0.7] }), () => 5.5, 20),
  ...engines,
}
