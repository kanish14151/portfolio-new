import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Stars } from '@react-three/drei'
import { useThree } from '@react-three/fiber'

function Orb({ item, pos, size = 0.5, onSelect, label }) {
  const m = useRef(), surface = useRef(), [hover, setHover] = useState(false)
  const seed = item.name.split('').reduce((n, c) => n + c.charCodeAt(0), 0)
  const spin = 0.12 + (seed % 9) * 0.018
  const direction = seed % 2 ? -1 : 1
  const tilt = ((seed % 7) - 3) * 0.055
  useFrame((_, d) => {
    const s = (hover ? 1.16 : 1)
    m.current.scale.x += (s - m.current.scale.x) * Math.min(1, d * 5)
    m.current.scale.setScalar(m.current.scale.x)
    if (surface.current) surface.current.rotation.y += d * spin * direction * (hover ? 1.8 : 1)
  })
  return (
    <group position={pos} rotation={[tilt, 0, tilt * 0.45]}>
      <group ref={m} onClick={() => onSelect(item)} onPointerOver={() => { setHover(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = '' }}>
        <mesh ref={surface}>
          <sphereGeometry args={[size, 48, 40]} />
          <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={hover ? 0.18 : 0.04} roughness={0.78} metalness={0.05} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[size * 1.18, size * 0.012, 6, 96]} />
          <meshBasicMaterial color={item.color} transparent opacity={0.42} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.32, 0]}>
          <torusGeometry args={[size * 1.28, size * 0.006, 4, 96]} />
          <meshBasicMaterial color="#c39851" transparent opacity={0.58} />
        </mesh>
      </group>
      {label && <Html center distanceFactor={9} position={[0, size + 0.48, 0]} style={{ pointerEvents: 'none' }}><span className="orb-label">{item.name}</span></Html>}
    </group>
  )
}
function Rig({ children, reduced, speed = 0.08 }) {
  const g = useRef()
  useFrame((s, d) => { if (!reduced) g.current.rotation.y += d * speed; g.current.rotation.x = s.pointer.y * 0.15 })
  return <group ref={g}>{children}</group>
}
function OrbitingOrb({ item, radius, phase = 0, speed = 0.18, direction = 1, size = 0.5, onSelect, label, pathColor = '#9d8c68', reduced = false }) {
  const orbit = useRef()
  useFrame((state) => {
    if (orbit.current) orbit.current.rotation.y = phase + (reduced ? 0 : state.clock.elapsedTime * speed * direction)
  })
  return <group ref={orbit}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.008, radius + 0.008, 128]} />
      <meshBasicMaterial color={pathColor} transparent opacity={0.48} side={2} />
    </mesh>
    <Orb item={item} pos={[radius, 0, 0]} size={size} onSelect={onSelect} label={label} />
  </group>
}
function orbitFor(index, compact) {
  const radius = compact ? 1.45 + (index % 3) * 0.62 : 1.8 + index * 0.75
  return {
    radius,
    phase: compact ? (index < 3 ? index * 0.3 : Math.PI + (index - 3) * 0.3) : index * 1.05,
    speed: 0.2 / Math.sqrt(radius),
    direction: index % 3 === 1 ? -1 : 1,
  }
}
const Scene = ({ children, cam, reduced }) => (
  <Canvas dpr={[1, 1.6]} camera={{ position: cam, fov: 50 }}>
    <CameraFit cam={cam} />
    <ambientLight intensity={0.9} /><pointLight position={[0, 0, 0]} intensity={18} color="#d9c79d" />
    <Stars radius={50} depth={30} count={650} factor={2} fade speed={reduced ? 0 : 0.2} />
    <Rig reduced={reduced}>{children}</Rig>
  </Canvas>
)

function CameraFit({ cam }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const compact = size.width < 680
    camera.position.set(...(compact ? [0, 0, 10] : cam))
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, cam, size.width])
  return null
}

export function Galaxy({ projects, onSelect, reduced }) {
  return (
    <Scene cam={[0, 5, 10]} reduced={reduced}>
      <GalaxyLayout projects={projects} onSelect={onSelect} reduced={reduced} />
    </Scene>
  )
}

function GalaxyLayout({ projects, onSelect, reduced }) {
  const { size } = useThree()
  const compact = size.width < 680
  return <group>
    <mesh><sphereGeometry args={[0.35, 24, 24]} /><meshBasicMaterial color="#e0c88c" /></mesh>
    {projects.map((p, i) => <OrbitingOrb key={p.id} item={p} label size={compact ? 0.36 : 0.5}
      {...orbitFor(i, compact)} onSelect={onSelect} reduced={reduced} />)}
  </group>
}
export function SolarSystem({ techs, onSelect, reduced }) {
  return (
    <Scene cam={[0, 6, 9]} reduced={reduced} >
      <SolarLayout techs={techs} onSelect={onSelect} reduced={reduced} />
    </Scene>
  )
}

function SolarLayout({ techs, onSelect, reduced }) {
  const { size } = useThree()
  const compact = size.width < 680
  return <group>
    <mesh><sphereGeometry args={[0.8, 40, 32]} /><meshStandardMaterial color="#c39851" emissive="#c39851" emissiveIntensity={0.08} roughness={0.8} /></mesh>
    {techs.map((t, i) => <OrbitingOrb key={t.name} item={t} size={0.32} label
      {...orbitFor(i, compact)} onSelect={onSelect} reduced={reduced} />)}
  </group>
}
