import { OrbitControls, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { BackSide, Box3, DataTexture, EdgesGeometry, MathUtils, NearestFilter, RedFormat, ShaderMaterial, Vector3 } from 'three'
import { CENTRE, parts } from '../lib/g700.js'
import Guard from './Guard.jsx'

const INK = '#191815'
const SILVER = '#f1ecdf'
const BLUEPRINT = '#1a3352'
const TERRACOTTA = '#ae4320'

const REST = 14.3 // degrees, nose up
const [HIGH, LOW] = [24, -12] // with the pointer at the top of the screen, and at the bottom
const STIFFNESS = 90 // of the spring that turns the jet; it is critically damped, so it never overshoots
const SPAN = 39.5 // metres across the canvas: room for the jet whichever way it is turned
const FOV = 18
const { degToRad, radToDeg } = MathUtils
const STEEPEST = degToRad(24) // view from above or below while level, so the jet stays clear of the name under it

// Seen from ahead of the starboard wing and a little above, so the nose points right
const [YAW, HEIGHT] = [degToRad(33), degToRad(16)]
const DISTANCE = SPAN / 2 / Math.tan(degToRad(FOV / 2))
const CAMERA = [-Math.sin(YAW) * Math.cos(HEIGHT), Math.sin(HEIGHT), -Math.cos(YAW) * Math.cos(HEIGHT)].map((n) => n * DISTANCE)
// From up there a level nose looks as if it points down. This is the pitch, in radians, that shows as the given angle
const [LEAN, SHOWN] = [Math.atan(Math.sin(YAW) * Math.tan(HEIGHT)), Math.hypot(Math.cos(HEIGHT), Math.sin(HEIGHT) * Math.sin(YAW))]
const pitchFor = (degrees) => LEAN + Math.asin(Math.sin(degToRad(degrees)) / SHOWN)

// A real model takes over once it is saved as public/models/g700.glb, its nose along +z as glTF expects.
// Looked up while building, so visitors never ask for a file that is not there.
const MODEL = Object.keys(import.meta.glob('/public/models/g700.glb')).length > 0 && `${import.meta.env.BASE_URL}models/g700.glb`

let supported
const canDraw = () => {
  if (supported === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}

/* The drawn jet -------------------------------------------------------------- */

// Light falls in four flat steps, like tints on a printed plate
const tints = new DataTexture(new Uint8Array([84, 150, 208, 255]), 4, 1, RedFormat)
tints.minFilter = tints.magFilter = NearestFilter
tints.needsUpdate = true

// The outline: the same shape a little larger and inside out, as thick on a phone as on a desktop
const outline = new ShaderMaterial({
  side: BackSide,
  uniforms: { ink: { value: 0.09 } },
  vertexShader: 'uniform float ink; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * ink, 1.0); }',
  fragmentShader: 'void main() { gl_FragColor = vec4(0.0097, 0.0091, 0.0075, 1.0); \n#include <colorspace_fragment>\n }',
})

const edges = Object.fromEntries(['wings', 'winglets', 'fin', 'tailplane', 'cowls'].map((name) => [name, new EdgesGeometry(parts[name], 28)]))

function DrawnJet() {
  const height = useThree((state) => state.size.height)
  useEffect(() => { outline.uniforms.ink.value = (1.6 * SPAN) / height }, [height])

  const body = (name, color) => (
    <group key={name}>
      <mesh geometry={parts[name]}><meshToonMaterial color={color} gradientMap={tints} /></mesh>
      <mesh geometry={parts[name]} material={outline} />
      {edges[name] && <lineSegments geometry={edges[name]}><lineBasicMaterial color={INK} /></lineSegments>}
    </group>
  )
  const flat = (name, color) => <mesh key={name} geometry={parts[name]}><meshBasicMaterial color={color} /></mesh>
  return (
    <group position={CENTRE.map((n) => -n)}>
      {['fuselage', 'fairing', 'wings', 'tailplane', 'bullet'].map((name) => body(name, SILVER))}
      {['fin', 'cowls', 'pylons'].map((name) => body(name, BLUEPRINT))}
      {body('winglets', TERRACOTTA)}
      <mesh geometry={parts.belly}><meshToonMaterial color={BLUEPRINT} gradientMap={tints} /></mesh>
      {flat('stripe', TERRACOTTA)}
      {flat('lips', TERRACOTTA)}
      {flat('windows', INK)}
      {flat('cockpit', INK)}
      {flat('throats', '#0c0d10')}
      {flat('hubs', '#6d675c')}
      <lineSegments geometry={parts.blades}><lineBasicMaterial color="#6d675c" /></lineSegments>
      <lineSegments geometry={parts.marks}><lineBasicMaterial color={INK} transparent opacity={0.6} /></lineSegments>
    </group>
  )
}

/** A model from a file, made as long as the drawn one and centred. */
function ModelJet() {
  const { scene } = useGLTF(MODEL)
  const [scale, position] = useMemo(() => {
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    const k = 33.4 / (size.z || 1)
    return [k, box.getCenter(new Vector3()).multiplyScalar(-k)]
  }, [scene])
  return <group rotation-y={-Math.PI / 2}><primitive object={scene} scale={scale} position={position} /></group>
}

/* Flying it --------------------------------------------------------------------- */

const nose = new Vector3()
const screen = new Vector3()

function Flight({ running, still, level, onTurn }) {
  const jet = useRef(null)
  const flight = useRef({ pitch: REST, target: REST, turning: 0, time: 0, ease: 1, held: false, stir: 0, touched: false })
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    const onPointer = (e) => {
      if (!running || e.pointerType !== 'mouse' || flight.current.held) return
      flight.current.touched = true
      flight.current.target = MathUtils.lerp(HIGH, LOW, e.clientY / window.innerHeight)
      if (still) invalidate()
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => window.removeEventListener('pointermove', onPointer)
  }, [running, still, invalidate])

  useFrame(({ camera }, delta) => {
    const f = flight.current
    const dt = Math.min(delta, 0.05)
    if (still) f.pitch = f.target
    else {
      f.turning += ((f.target - f.pitch) * STIFFNESS - f.turning * 2 * Math.sqrt(STIFFNESS)) * dt
      f.pitch += f.turning * dt
      f.time += dt
      f.ease += ((f.held ? 0 : 1) - f.ease) * Math.min(1, dt * 3) // steadies while it is held
      if (f.touched) f.stir += (1 - f.stir) * Math.min(1, dt) // keeps its first angle until someone takes over
    }
    // Riding the air: a slow rise and fall, banking a little as it goes
    const sway = still ? 0 : f.ease
    const pitch = pitchFor(f.pitch + sway * f.stir * 0.45 * Math.sin(f.time * 0.9))
    jet.current.position.y = sway * 0.28 * Math.sin(f.time * 0.7)
    jet.current.rotation.set(degToRad(sway * 2.6 * Math.sin(f.time * 0.53)), 0, -pitch, 'ZYX')

    // The wind blows level across the screen, so the angle that meets it is the one seen from here
    nose.set(-1, 0, 0).applyEuler(jet.current.rotation)
    const angle = radToDeg(Math.asin(MathUtils.clamp(nose.dot(screen.setFromMatrixColumn(camera.matrixWorld, 1)), -1, 1)))
    // The air bends with the slope that shows: all of it side on, none with the nose toward you, the other way when it flies left
    onTurn(angle, angle * nose.dot(screen.setFromMatrixColumn(camera.matrixWorld, 0)))
  })

  return (
    <>
      <group ref={jet}>
        {MODEL ? <Guard fallback={<DrawnJet />}><Suspense fallback={<DrawnJet />}><ModelJet /></Suspense></Guard> : <DrawnJet />}
      </group>
      <OrbitControls
        makeDefault enableZoom={false} enablePan={false} enableDamping={!still} dampingFactor={0.05} rotateSpeed={0.4}
        minPolarAngle={level ? Math.PI / 2 - STEEPEST : 0} maxPolarAngle={level ? Math.PI / 2 + STEEPEST : Math.PI}
        onStart={() => { flight.current.held = flight.current.touched = true }} onEnd={() => { flight.current.held = false }}
      />
    </>
  )
}

/** A G700 to turn about by dragging. Tells onTurn the angle at which it meets the wind, and the slope the air bends to, in degrees. */
export default function Gulfstream3D({ running, still, level, onTurn }) {
  if (!canDraw()) throw new Error('WebGL 2 is not available')
  return (
    <Canvas
      flat dpr={[1, 2]} frameloop={running && !still ? 'always' : 'demand'} gl={{ alpha: true, antialias: true }}
      camera={{ fov: FOV, near: DISTANCE - 30, far: DISTANCE + 30, position: CAMERA }} resize={{ offsetSize: true, scroll: false }}
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[-30, 60, -45]} intensity={2.05} />
      <Flight running={running} still={still} level={level} onTurn={onTurn} />
    </Canvas>
  )
}
