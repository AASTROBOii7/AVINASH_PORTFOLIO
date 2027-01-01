import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { BackSide, DataTexture, MathUtils, MeshToonMaterial, NearestFilter, RedFormat, ShaderMaterial } from 'three'
import { blueprint, rover, WHEEL } from '../lib/rover.js'
import MarsScenery from './MarsScenery.jsx'

const FOV = 20
const FASTEST = 1.6 // of the whole build in a second: only a leap down the page is held back
const DRIVE = 2.6 // metres driven once it is finished
const { clamp, smoothstep, lerp, degToRad } = MathUtils

/* Drawing ----------------------------------------------------------------- */

const tints = new DataTexture(new Uint8Array([84, 150, 208, 255]), 4, 1, RedFormat)
tints.minFilter = tints.magFilter = NearestFilter
tints.needsUpdate = true

const uniforms = { uAt: { value: 0 }, uDrive: { value: 0 }, uRotor: { value: 0 }, uInk: { value: 0.012 } }

// Moves each vertex with its piece: grows out of nothing, glides in, turns into place
const ASSEMBLE = `
  attribute vec2 aTime; attribute vec3 aFrom; attribute vec3 aPivot; attribute vec3 aTwist; attribute vec4 aSpin;
  uniform float uAt; uniform float uDrive; uniform float uRotor;
  vec3 turned(vec3 v, vec3 axis, float a) { return v * cos(a) + cross(axis, v) * sin(a) + axis * dot(axis, v) * (1.0 - cos(a)); }
  void assemble(inout vec3 p, inout vec3 n) {
    if (aSpin.w > 0.5) {
      vec3 axis = aSpin.w < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      float a = aSpin.w < 1.5 ? -uDrive / ${WHEEL.toFixed(3)} : aSpin.w < 2.5 ? uRotor : -uRotor;
      p = aSpin.xyz + turned(p - aSpin.xyz, axis, a);
      n = turned(n, axis, a);
    }
    float t = clamp((uAt - aTime.x) / aTime.y, 0.0, 1.0);
    float away = 1.0 - t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    float angle = length(aTwist);
    if (angle > 0.0) {
      vec3 axis = aTwist / angle;
      p = aPivot + turned(p - aPivot, axis, angle * away);
      n = turned(n, axis, angle * away);
    }
    p = mix(aPivot, p, smoothstep(0.0, 0.4, t)) + aFrom * away;
  }`

const toon = Object.fromEntries(rover.map(({ color }) => {
  const material = new MeshToonMaterial({ color, gradientMap: tints })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${ASSEMBLE}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; vec3 moved = position; assemble(moved, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = moved;')
  }
  return [color, material]
}))

const outline = new ShaderMaterial({
  side: BackSide, uniforms,
  vertexShader: `uniform float uInk; ${ASSEMBLE}
    void main() {
      vec3 p = position; vec3 n = normal;
      assemble(p, n);
      float grown = smoothstep(0.0, 0.4, (uAt - aTime.x) / aTime.y);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p + n * uInk * grown, 1.0);
    }`,
  fragmentShader: 'void main() { gl_FragColor = vec4(0.0097, 0.0091, 0.0075, 1.0); \n#include <colorspace_fragment>\n }',
})

const drawing = new ShaderMaterial({
  uniforms, transparent: true, depthWrite: false,
  vertexShader: `attribute vec2 aTime; uniform float uAt; varying float vShown;
    void main() {
      vShown = 1.0 - smoothstep(0.45, 1.0, (uAt - aTime.x) / aTime.y);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: 'varying float vShown; void main() { gl_FragColor = vec4(0.0103, 0.0331, 0.0844, 0.24 * vShown); \n#include <colorspace_fragment>\n }',
})

/* Mars -------------------------------------------------------------------- */

const ROCKS = [[-2.6, -1.9, 0.17], [-1.9, 1.5, 0.08], [-0.9, -2.5, 0.1], [0.3, -2.1, 0.14], [0.9, 1.5, 0.06], [1.5, -1.7, 0.16], [2.5, 1.6, 0.09], [-0.5, 1.45, 0.05]]
const WORLD = 5.2 // the rocks come round again after this far

function Ground() {
  const rocks = useRef(null)
  useFrame(() => {
    rocks.current.children.forEach((rock, i) => {
      rock.position.x = MathUtils.euclideanModulo(ROCKS[i][0] - uniforms.uDrive.value + WORLD / 2, WORLD) - WORLD / 2
      rock.scale.setScalar(ROCKS[i][2] * (1 - smoothstep(Math.abs(rock.position.x), 1.9, 2.5)))
    })
  })
  return (
    <>
      {[[2.75, 0.1], [2.2, 0.12], [1.55, 0.14]].map(([r, opacity], i) => (
        <mesh key={r} rotation-x={-Math.PI / 2} position-y={-0.03 + i * 0.006} scale={[1, 0.72, 1]}>
          <circleGeometry args={[r, 72]} /><meshBasicMaterial color="#ae4320" transparent opacity={opacity} depthWrite={false} />
        </mesh>
      ))}
      <group ref={rocks}>
        {ROCKS.map(([x, z, r], i) => (
          <mesh key={x} position={[x, r * 0.3, z]} rotation={[i, i * 2, i * 3]}><dodecahedronGeometry args={[1, 0]} /><meshToonMaterial color="#b9613f" gradientMap={tints} /></mesh>
        ))}
      </group>
    </>
  )
}

/* Building ---------------------------------------------------------------- */

/** `target.current` holds how far the page has been scrolled through the section: 0 to 1 builds the rover, 1 to 2 drives it. */
function Scene({ target, scenery }) {
  const turntable = useRef(null)
  const body = useRef(null)
  const motion = useRef({ lead: 0, at: 0, told: -1 })
  const { size } = useThree()

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const m = motion.current
    // Followed twice over, so it eases into every movement as well as out of it, about a tenth of a second behind the page
    const follow = 1 - Math.exp(-dt * 18)
    m.lead += clamp((target.current - m.lead) * follow, -FASTEST * dt, FASTEST * dt)
    m.at += (m.lead - m.at) * follow
    if (Math.abs(m.at - m.told) > 0.0004) {
      m.told = m.at
      scenery.current?.style.setProperty('--at', m.at.toFixed(4))
    }
    const going = clamp(m.at - 1, 0, 1)
    uniforms.uAt.value = Math.min(m.at, 1)
    uniforms.uDrive.value = going * DRIVE
    uniforms.uRotor.value += dt * 15 * smoothstep(m.at, 0.985, 1.25)

    // Far enough to fit the whole rover, whether its space is tall or wide
    const tan = Math.tan(degToRad(FOV / 2))
    const distance = Math.max(4, 5.7 / (size.width / size.height)) / 2 / tan
    const up = degToRad(15)
    camera.position.set(0, Math.sin(up) * distance, Math.cos(up) * distance)
    camera.lookAt(0, 0, 0)
    uniforms.uInk.value = (1.5 * 2 * tan * distance) / size.height
    turntable.current.rotation.y = lerp(-0.85, -0.32, clamp(m.at, 0, 1))
    body.current.position.y = going > 0 && going < 1 ? 0.01 * Math.sin(going * DRIVE * 14) : 0
  }, -1)

  return (
    <group ref={turntable} position-y={-1.22}>
      <Ground />
      <group ref={body}>
        {rover.map(({ color, geometry }) => (
          <group key={color}>
            <mesh geometry={geometry} material={toon[color]} frustumCulled={false} />
            <mesh geometry={geometry} material={outline} frustumCulled={false} />
          </group>
        ))}
        <lineSegments geometry={blueprint} material={drawing} frustumCulled={false} />
      </group>
    </group>
  )
}

/** The rover beside the timeline. Turns while `running`; `target` is described above. */
export default function RoverStage({ running, target }) {
  const scenery = useRef(null)
  return (
    <>
      <MarsScenery scene={scenery} />
      <Canvas flat dpr={[1, 2]} frameloop={running ? 'always' : 'never'} gl={{ alpha: true, antialias: true }} camera={{ fov: FOV, near: 1, far: 80 }} resize={{ offsetSize: true, scroll: false }}>
        <ambientLight intensity={0.95} />
        <directionalLight position={[5, 9, 7]} intensity={2.05} />
        <Scene target={target} scenery={scenery} />
      </Canvas>
    </>
  )
}
