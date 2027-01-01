// A Mars rover, piece by piece and bolt by bolt, in metres: front along +x, y up, the near side at +z.
// Everything is joined into one geometry per colour. Each vertex knows when its piece sets off and where from,
// so the graphics card does all the moving, and hundreds of pieces cost no more than one.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, EdgesGeometry, Euler, Matrix4, Quaternion, SphereGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const SILVER = '#f1ecdf'
const NAVY = '#1a3352'
const RUST = '#ae4320'
const DARK = '#47433b'
const GOLD = '#c9a25a'
const INK = '#191815'

const SIDE = Math.PI / 2
const ONE = new Vector3(1, 1, 1)
const UP = new Vector3(0, 1, 0)

/* Collecting pieces ------------------------------------------------------- */

const pieces = [] // in building order
let open = null

/** Everything drawn inside belongs to one piece. `from` is where it comes from, `twist` how it turns on the way, and
    `weight` its share of the build. `spin` names what it turns with once the rover is running. */
function piece({ from = [0, 0.6, 0], twist = [0, 0, 0], weight = 1, spin = 0, centre = [0, 0, 0] }, draw) {
  open = { from, twist, weight, spin, centre, shapes: [] }
  draw()
  pieces.push(open)
  open = null
}
const add = (color, solid, simple, matrix) => open.shapes.push({ color, solid, simple, matrix })
const place = (at, turn = [0, 0, 0]) => new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), ONE)
const box = (color, size, at, turn, steps = 2) => add(color, new RoundedBoxGeometry(...size, steps, Math.min(...size) * 0.16), new BoxGeometry(...size), place(at, turn))
const drum = (color, r, length, at, turn, r2 = r, sides = 28) => add(color, new CylinderGeometry(r2, r, length, sides), new CylinderGeometry(r2, r, length, Math.min(sides, 12)), place(at, turn))
const ball = (color, r, at) => add(color, new SphereGeometry(r, 18, 12), null, place(at))
function tube(color, r, a, b) {
  const [from, to] = [new Vector3(...a), new Vector3(...b)]
  const along = to.clone().sub(from)
  const matrix = new Matrix4().compose(from.clone().add(to).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, along.clone().normalize()), ONE)
  add(color, new CylinderGeometry(r, r, along.length(), 14), new CylinderGeometry(r, r, along.length(), 6), matrix)
}

/** A hexagonal bolt that is screwed in along `axis`, which points out of the surface. */
function bolt(at, axis, { color = GOLD, r = 0.027, spin, centre } = {}) {
  const out = new Vector3(...axis).normalize()
  const turn = out.clone().multiplyScalar(9)
  piece({ from: out.clone().multiplyScalar(0.42).toArray(), twist: turn.toArray(), weight: 0.3, spin, centre }, () => {
    const matrix = new Matrix4().compose(new Vector3(...at), new Quaternion().setFromUnitVectors(UP, out), ONE)
    add(color, new CylinderGeometry(r, r, 0.03, 6), null, matrix)
    add(DARK, new CylinderGeometry(r * 1.45, r * 1.45, 0.01, 12), null, matrix.clone().multiply(place([0, -0.012, 0])))
  })
}
const circle = (n, r, f, offset = 0) => { for (let i = 0; i < n; i++) f(Math.cos(offset + (i / n) * Math.PI * 2) * r, Math.sin(offset + (i / n) * Math.PI * 2) * r, i) }

/* The rover --------------------------------------------------------------- */

export const WHEEL = 0.29
const SCOUT = [-1.55, 2.3, -0.1]
const axles = [1.2, 0.02, -1.12]

// Body: floor, box, panels
piece({ from: [0, -0.5, 0], weight: 1.5 }, () => box(GOLD, [1.5, 0.14, 1.0], [0, 0.75, 0]))
piece({ from: [0, 0.8, 0], weight: 2 }, () => box(SILVER, [1.9, 0.44, 1.2], [0, 1.0, 0]))
for (const s of [1, -1]) {
  piece({ from: [0, 0, s * 0.7] }, () => box(NAVY, [0.62, 0.26, 0.03], [-0.42, 1.0, s * 0.605]))
  for (const [x, y] of [[-0.69, 0.9], [-0.69, 1.1], [-0.15, 1.1], [-0.15, 0.9]]) bolt([x, y, s * 0.63], [0, 0, s], { r: 0.02 })
  piece({ from: [0, 0, s * 0.6], weight: 0.7 }, () => box(RUST, [0.34, 0.05, 0.03], [0.62, 1.1, s * 0.605]))
}
for (const z of [0.4, -0.4]) piece({ from: [0.6, 0, 0], weight: 0.6 }, () => box(INK, [0.07, 0.08, 0.1], [0.96, 0.9, z])) // hazard cameras

// Suspension: rod by rod, a joint at each end
for (const s of [1, -1]) {
  const z = s * 0.86
  const out = [0, 0, s * 0.7]
  const pivot = [0.3, 0.98, z]
  const joint = [-0.52, 0.72, z]
  piece({ from: out }, () => tube(DARK, 0.05, [0.3, 0.98, s * 0.55], pivot))
  piece({ from: [0.4, 0.1, s * 0.4] }, () => tube(SILVER, 0.05, pivot, [1.2, 0.74, z]))
  piece({ from: [-0.4, 0.1, s * 0.4] }, () => tube(SILVER, 0.05, pivot, joint))
  piece({ from: out, twist: [0, 0, 4] }, () => drum(RUST, 0.1, 0.1, pivot, [SIDE, 0, 0]))
  circle(5, 0.062, (x, y) => bolt([0.3 + x, 0.98 + y, z + s * 0.06], [0, 0, s], { r: 0.015 }))
  piece({ from: [0.2, -0.2, s * 0.5] }, () => tube(SILVER, 0.045, joint, [0.02, 0.62, z]))
  piece({ from: [-0.3, -0.2, s * 0.5] }, () => tube(SILVER, 0.045, joint, [-1.12, 0.66, z]))
  piece({ from: out, twist: [0, 0, 4] }, () => drum(RUST, 0.075, 0.1, joint, [SIDE, 0, 0]))
  bolt([joint[0], joint[1], z + s * 0.06], [0, 0, s], { r: 0.028 })
  for (const [x, y] of [[1.2, 0.74], [0.02, 0.62], [-1.12, 0.66]]) {
    piece({ from: [0, -0.45, s * 0.2] }, () => {
      ball(SILVER, 0.055, [x, y, z])
      tube(SILVER, 0.04, [x, y, z], [x, WHEEL, z])
    })
    piece({ from: [0, 0.3, s * 0.45], weight: 0.7 }, () => box(NAVY, [0.14, 0.15, 0.13], [x, y - 0.06, z]))
    bolt([x, y - 0.06, z + s * 0.075], [0, 0, s], { r: 0.022 })
    piece({ from: out, weight: 0.6 }, () => tube(DARK, 0.045, [x, WHEEL, z - s * 0.03], [x, WHEEL, s * 0.99]))
  }
}

// Six wheels, one at a time: the tyre, its spokes, the hub, then the bolts
for (const s of [1, -1]) {
  for (const x of axles) {
    const centre = [x, WHEEL, s * 1.12]
    const on = { spin: 1, centre }
    const at = (dx, dy, dz) => [x + dx, WHEEL + dy, centre[2] + dz]
    const face = s * 0.15
    piece({ ...on, from: [0, 0, s * 0.95], twist: [0, 0, -s * 3.2], weight: 3.2 }, () => {
      drum(DARK, WHEEL - 0.02, 0.3, at(0, 0, 0), [SIDE, 0, 0], undefined, 36)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        box(DARK, [0.035, 0.035, 0.31], at(Math.cos(a) * (WHEEL - 0.012), Math.sin(a) * (WHEEL - 0.012), 0), [0, 0, a], 1)
      }
      drum(SILVER, 0.2, 0.02, at(0, 0, -face), [SIDE, 0, 0])
    })
    piece({ ...on, from: [0, 0, s * 0.75], twist: [0, 0, s * 2.6], weight: 1.2 }, () => {
      drum(SILVER, 0.2, 0.02, at(0, 0, face), [SIDE, 0, 0])
      for (let i = 0; i < 3; i++) box(DARK, [0.38, 0.035, 0.02], at(0, 0, s * 0.165), [0, 0, (i * Math.PI) / 3], 1)
    })
    piece({ ...on, from: [0, 0, s * 0.6], twist: [0, 0, s * 5], weight: 0.7 }, () => drum(RUST, 0.07, 0.04, at(0, 0, s * 0.175), [SIDE, 0, 0]))
    circle(6, 0.125, (dx, dy) => bolt(at(dx, dy, s * 0.178), [0, 0, s], { ...on, r: 0.017 }), Math.PI / 6)
  }
}

// Deck: the plate, its bolts, then what stands on it
piece({ from: [0, 0.75, 0], weight: 2 }, () => box(SILVER, [2.08, 0.06, 1.38], [0, 1.255, 0]))
for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) bolt([x, 1.295, 0.62], UP.toArray(), { r: 0.021 })
for (const x of [0.95, 0.48, 0, -0.48, -0.95]) bolt([x, 1.295, -0.62], UP.toArray(), { r: 0.021 })
piece({}, () => box(NAVY, [0.5, 0.13, 0.36], [0.1, 1.35, -0.36]))
piece({}, () => box(GOLD, [0.34, 0.1, 0.3], [0.28, 1.33, 0.3]))
piece({}, () => box(SILVER, [0.26, 0.16, 0.24], [-0.2, 1.36, 0.02]))
piece({ twist: [0, 5, 0], weight: 0.7 }, () => drum(RUST, 0.085, 0.05, [0.62, 1.31, 0.42]))
piece({ twist: [0, 4, 0], weight: 0.7 }, () => drum(DARK, 0.1, 0.2, [-0.75, 1.38, -0.42]))
piece({ weight: 0.6 }, () => tube(DARK, 0.012, [-0.2, 1.4, 0.02], [-0.2, 1.8, 0.02]))

// Power source: the core, then fin after fin
{
  const turn = new Euler(0, 0, SIDE - 0.42)
  const at = new Vector3(-1.34, 1.2, 0)
  const along = UP.clone().applyEuler(turn)
  for (const s of [1, -1]) piece({ from: [-0.5, 0, s * 0.3], weight: 0.6 }, () => tube(DARK, 0.03, [-0.94, 1.02, s * 0.3], [-1.2, 1.1, s * 0.16]))
  piece({ from: along.clone().multiplyScalar(0.6).toArray(), weight: 1.4 }, () => drum(DARK, 0.19, 0.62, at.toArray(), turn.toArray()))
  for (let i = 0; i < 8; i++) {
    const q = new Quaternion().setFromEuler(turn).multiply(new Quaternion().setFromAxisAngle(UP, (i / 8) * Math.PI * 2))
    const out = new Vector3(0.24, 0, 0).applyQuaternion(q)
    piece({ from: out.clone().multiplyScalar(2).toArray(), weight: 0.55 }, () => box(SILVER, [0.16, 0.56, 0.022], out.clone().add(at).toArray(), new Euler().setFromQuaternion(q).toArray()))
  }
  for (const s of [-1, 1]) {
    const end = along.clone().multiplyScalar(s)
    piece({ from: end.clone().multiplyScalar(0.55).toArray(), twist: end.clone().multiplyScalar(5).toArray(), weight: 0.7 }, () => drum(RUST, 0.15, 0.05, at.clone().addScaledVector(end, 0.33).toArray(), turn.toArray()))
  }
  bolt(at.clone().addScaledVector(along, 0.37).toArray(), along.toArray(), { r: 0.035 })
}

// Camera mast
piece({ twist: [0, 4, 0] }, () => drum(DARK, 0.13, 0.08, [0.78, 1.32, -0.4]))
circle(5, 0.105, (x, z) => bolt([0.78 + x, 1.37, -0.4 + z], UP.toArray(), { r: 0.014 }))
piece({ from: [0, 0.7, 0], weight: 1.4 }, () => tube(SILVER, 0.06, [0.78, 1.34, -0.4], [0.78, 2.16, -0.4]))
piece({ twist: [0, 5, 0], weight: 0.7 }, () => drum(RUST, 0.08, 0.07, [0.78, 2.14, -0.4]))
piece({ from: [0, 0.5, 0], twist: [0, 1.2, 0], weight: 1.4 }, () => box(SILVER, [0.26, 0.25, 0.62], [0.8, 2.32, -0.4]))
piece({ from: [0.5, 0, 0], twist: [4, 0, 0], weight: 0.7 }, () => drum(INK, 0.085, 0.05, [0.94, 2.36, -0.4], [0, 0, SIDE]))
piece({ from: [0.5, 0, 0], twist: [6, 0, 0], weight: 0.6 }, () => drum(GOLD, 0.045, 0.055, [0.945, 2.36, -0.4], [0, 0, SIDE]))
for (const s of [1, -1]) {
  piece({ from: [0.5, 0, 0], weight: 0.6 }, () => {
    box(NAVY, [0.14, 0.11, 0.13], [0.9, 2.29, -0.4 + s * 0.21])
    drum(INK, 0.038, 0.04, [0.975, 2.29, -0.4 + s * 0.21], [0, 0, SIDE])
  })
}

// Robotic arm, from the shoulder out to the drill
piece({ from: [0.3, 0, 0.5], twist: [0, 0, 4] }, () => drum(RUST, 0.1, 0.24, [1.06, 0.98, 0.3], [SIDE, 0, 0]))
circle(4, 0.055, (x, y) => bolt([1.06 + x, 0.98 + y, 0.43], [0, 0, 1], { r: 0.016 }))
piece({ from: [0.25, 0.5, 0.1], twist: [0, 0, 0.9], weight: 1.3 }, () => tube(SILVER, 0.065, [1.06, 0.98, 0.3], [1.72, 1.36, 0.3]))
piece({ from: [0, 0.5, 0], weight: 0.7 }, () => box(NAVY, [0.2, 0.17, 0.15], [1.38, 1.165, 0.3], [0, 0, 0.52]))
piece({ from: [0.1, 0.1, 0.55], twist: [0, 0, 4] }, () => drum(RUST, 0.09, 0.22, [1.72, 1.36, 0.3], [SIDE, 0, 0]))
circle(4, 0.05, (x, y) => bolt([1.72 + x, 1.36 + y, 0.42], [0, 0, 1], { r: 0.015 }))
piece({ from: [0.25, 0.4, 0.1], twist: [0, 0, -0.9], weight: 1.3 }, () => tube(SILVER, 0.052, [1.72, 1.36, 0.3], [2.1, 0.86, 0.3]))
piece({ from: [0.2, -0.3, 0.3], twist: [0, 0, 4], weight: 1.1 }, () => {
  ball(DARK, 0.075, [2.1, 0.86, 0.3])
  drum(NAVY, 0.17, 0.2, [2.14, 0.74, 0.3], [SIDE, 0, 0])
})
circle(5, 0.11, (x, y) => bolt([2.14 + x, 0.74 + y, 0.41], [0, 0, 1], { r: 0.015 }))
piece({ from: [0.35, 0, 0.15], weight: 0.8 }, () => {
  box(SILVER, [0.2, 0.16, 0.2], [2.32, 0.78, 0.3])
  drum(INK, 0.05, 0.03, [2.435, 0.78, 0.3], [0, 0, SIDE])
})
piece({ from: [0, 0.3, 0.35], weight: 0.7 }, () => box(GOLD, [0.16, 0.2, 0.18], [2.06, 0.9, 0.44]))
piece({ from: [0, -0.3, 0.1], twist: [0, 6, 0], weight: 0.9 }, () => {
  tube(DARK, 0.045, [2.16, 0.62, 0.3], [2.2, 0.38, 0.3])
  drum(RUST, 0.008, 0.16, [2.21, 0.31, 0.3], [0, 0, 0.16], 0.045)
})

// Antenna
piece({ twist: [0, 4, 0], weight: 0.8 }, () => drum(DARK, 0.09, 0.14, [-0.55, 1.35, 0.42]))
piece({ weight: 0.7 }, () => tube(SILVER, 0.035, [-0.55, 1.4, 0.42], [-0.55, 1.68, 0.42]))
piece({ weight: 0.6 }, () => box(RUST, [0.1, 0.1, 0.12], [-0.55, 1.68, 0.42]))
piece({ from: [0, 0.4, 0.3], twist: [0.5, 1, 0], weight: 1.3 }, () => drum(NAVY, 0.33, 0.045, [-0.6, 1.8, 0.47], [0.95, 0, 0.35], undefined, 6))
piece({ from: [0.05, 0.25, 0.4], weight: 0.9 }, () => drum(GOLD, 0.25, 0.05, [-0.604, 1.807, 0.478], [0.95, 0, 0.35], undefined, 6))

// Scout helicopter
{
  const [x, y, z] = SCOUT
  piece({ from: [0, 0.4, 0], weight: 1.2 }, () => box(GOLD, [0.25, 0.2, 0.25], SCOUT))
  piece({ from: [0.35, 0, 0], weight: 0.5 }, () => box(INK, [0.02, 0.07, 0.1], [x + 0.13, y, z]))
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) piece({ from: [a * 0.25, -0.25, b * 0.25], weight: 0.5 }, () => tube(DARK, 0.012, [x + a * 0.1, y + 0.02, z + b * 0.1], [x + a * 0.3, y - 0.34, z + b * 0.3]))
  piece({ from: [0, 0.4, 0], weight: 0.6 }, () => tube(DARK, 0.018, [x, y + 0.1, z], [x, y + 0.46, z]))
  for (const [spin, h, turn] of [[2, 0.25, 1.7], [3, 0.34, 0.5]]) {
    piece({ from: [0, 0.4, 0], twist: [0, 3, 0], spin, centre: SCOUT, weight: 0.9 }, () => {
      box(DARK, [1.25, 0.014, 0.085], [x, y + h, z], [0, turn, 0])
      drum(RUST, 0.04, 0.04, [x, y + h, z])
    })
  }
  piece({ from: [0, 0.35, 0], weight: 0.7 }, () => box(NAVY, [0.3, 0.02, 0.18], [x, y + 0.47, z]))
}

/* Joining them ------------------------------------------------------------ */

const FLIGHT = 8.5 // how long a piece travels, in weights: more of it means more pieces in the air at once
const total = pieces.reduce((sum, p) => sum + p.weight, 0)

/** Gives every vertex of a shape what its piece has to know. */
function label(geometry, values) {
  const n = geometry.attributes.position.count
  for (const [name, value] of Object.entries(values)) {
    const array = new Float32Array(n * value.length)
    for (let i = 0; i < n; i++) array.set(value, i * value.length)
    geometry.setAttribute(name, new BufferAttribute(array, value.length))
  }
  return geometry
}

const solids = {}
const lines = []
let passed = 0
for (const p of pieces) {
  // Small things are quicker, and the last piece arrives exactly at 1
  const length = (FLIGHT * (p.weight < 0.5 ? 0.7 : 1)) / (total + FLIGHT)
  const time = [passed / (total + FLIGHT), length]
  passed += p.weight
  const middle = p.shapes.reduce((sum, { matrix }) => sum.add(new Vector3().setFromMatrixPosition(matrix)), new Vector3()).divideScalar(p.shapes.length)
  const pivot = (p.spin === 1 ? p.centre : middle.toArray())
  for (const { color, solid, simple, matrix } of p.shapes) {
    const g = solid.index ? solid.toNonIndexed() : solid
    g.deleteAttribute('uv')
    g.clearGroups()
    g.applyMatrix4(matrix)
    ;(solids[color] ??= []).push(label(g, { aTime: time, aFrom: p.from, aPivot: pivot, aTwist: p.twist, aSpin: [...p.centre, p.spin ?? 0] }))
    if (simple) lines.push(label(new EdgesGeometry(simple, 35).applyMatrix4(matrix), { aTime: time }))
  }
}

export const rover = Object.entries(solids).map(([color, list]) => ({ color, geometry: mergeGeometries(list) }))
/** The blueprint: every line fades once the piece it stands for has arrived. */
export const blueprint = new BufferGeometry().copy(mergeGeometries(lines))
