import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, RoundedBox, Stars, useTexture } from '@react-three/drei'
import * as THREE from 'three'

const workspaces = [
  { id: 'agrisynapse', name: 'AgriSynapse', type: 'flower', color: '#78a96f' },
  { id: 'q-shield-x', name: 'Q-SHIELD X', type: 'heartchip', color: '#f08072' },
  { id: 'orbitalsense-ai', name: 'OrbitalSense AI', type: 'orbit', color: '#83cbd0' },
  { id: 'smart-tourist-planner', name: 'Tourist Planner', type: 'travel', color: '#e8bd73' },
  { id: 'multi-agent-news', name: 'Multi-Agent News', type: 'network', color: '#d795bd' },
  { id: 'flower-recognition', name: 'Flower Recognition', type: 'flower', color: '#cf8193' },
]

function WorkspaceModel({ type, color }) {
  const tint = new THREE.Color(color)
  if (type === 'heartchip') return <group position={[0, 0.05, 0.02]}>
    <group scale={0.76} position={[0, -0.03, 0]}>
      <RoundedBox args={[0.72, 0.58, 0.12]} radius={0.07} smoothness={3}><meshStandardMaterial color="#243642" metalness={0.68} roughness={0.28} /></RoundedBox>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[(i % 3 - 1) * 0.23, i < 3 ? 0.36 : -0.36, 0]}><boxGeometry args={[0.045, 0.15, 0.04]} /><meshStandardMaterial color="#aec4bf" metalness={0.7} /></mesh>)}
    </group>
    <group position={[0, 0.12, 0.12]} scale={0.72}>
      <mesh><sphereGeometry args={[0.42, 24, 24]} /><meshStandardMaterial color="#af4350" emissive="#a62838" emissiveIntensity={0.35} roughness={0.35} /></mesh>
      <mesh position={[0.03, 0, 0.15]}><torusGeometry args={[0.23, 0.07, 10, 24]} /><meshStandardMaterial color="#ec7777" metalness={0.35} roughness={0.24} /></mesh>
    </group>
  </group>
  if (type === 'heart') {
    const s = new THREE.Shape()
    s.moveTo(0, -0.22); s.bezierCurveTo(-0.62, 0.12, -0.35, 0.62, 0, 0.36); s.bezierCurveTo(0.35, 0.62, 0.62, 0.12, 0, -0.22)
    return <mesh position={[0, 0.08, 0.12]} rotation={[0, 0, 0]}><extrudeGeometry args={[s, { depth: 0.09, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025 }]} /><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.35} roughness={0.35} /></mesh>
  }
  if (type === 'chip') return <group position={[0, 0.05, 0.1]}>
    <RoundedBox args={[0.58, 0.52, 0.12]} radius={0.07} smoothness={3}><meshStandardMaterial color="#243642" metalness={0.68} roughness={0.28} /></RoundedBox>
    <mesh position={[0, 0, 0.075]}><boxGeometry args={[0.3, 0.28, 0.025]} /><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.75} metalness={0.3} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[(i % 4 - 1.5) * 0.14, i < 4 ? 0.31 : -0.31, 0.02]}><boxGeometry args={[0.045, 0.13, 0.04]} /><meshStandardMaterial color="#cad9d5" metalness={0.7} /></mesh>)}
  </group>
  if (type === 'orbit') return <group position={[0, 0.05, 0.08]}>
    <mesh><sphereGeometry args={[0.27, 24, 24]} /><meshStandardMaterial color="#4f8b82" roughness={0.78} /></mesh>
    <mesh rotation={[0.55, 0.2, 0.25]}><torusGeometry args={[0.47, 0.018, 8, 48]} /><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.6} /></mesh>
    <mesh position={[0.4, 0.18, 0.02]}><boxGeometry args={[0.15, 0.1, 0.035]} /><meshStandardMaterial color="#b9d1d4" metalness={0.65} /></mesh>
    <mesh position={[-0.36, -0.2, 0.03]}><boxGeometry args={[0.13, 0.09, 0.035]} /><meshStandardMaterial color="#b9d1d4" metalness={0.65} /></mesh>
  </group>
  if (type === 'travel') return <group position={[0, 0.06, 0.1]}>
    <mesh><planeGeometry args={[0.75, 0.5]} /><meshStandardMaterial color="#dfe7dc" /></mesh>
    <mesh position={[-0.2, 0.1, 0.015]}><sphereGeometry args={[0.055, 12, 12]} /><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.8} /></mesh>
    <mesh position={[0.17, -0.12, 0.015]}><sphereGeometry args={[0.055, 12, 12]} /><meshStandardMaterial color="#d67b60" emissive="#d67b60" emissiveIntensity={0.6} /></mesh>
    <mesh position={[0, 0, 0.012]}><torusGeometry args={[0.28, 0.012, 6, 32, Math.PI * 1.25]} /><meshStandardMaterial color={tint} /></mesh>
  </group>
  if (type === 'network') return <group position={[0, 0.08, 0.1]}>
    {[[0, 0, 0], [-0.32, 0.2, 0], [0.31, 0.22, 0], [-0.25, -0.26, 0], [0.28, -0.2, 0]].map((p, i) => <mesh key={i} position={p}><icosahedronGeometry args={[i ? 0.075 : 0.13, 1]} /><meshStandardMaterial color={i ? tint : '#f0d390'} emissive={i ? tint : '#f0d390'} emissiveIntensity={0.75} /></mesh>)}
    {[[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [3, 4]].map(([a, b], i) => { const pts = [[0, 0, 0], [-0.32, 0.2, 0], [0.31, 0.22, 0], [-0.25, -0.26, 0], [0.28, -0.2, 0]]; return <mesh key={i}><tubeGeometry args={[new THREE.LineCurve3(new THREE.Vector3(...pts[a]), new THREE.Vector3(...pts[b])), 12, 0.008, 5, false]} /><meshBasicMaterial color={tint} /></mesh> })}
  </group>
  return <group position={[0, 0.04, 0.1]}>
    <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.035, 0.045, 0.48, 10]} /><meshStandardMaterial color="#668c63" /></mesh>
    {Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return <mesh key={i} position={[Math.cos(a) * 0.14, 0.19 + Math.sin(a) * 0.14, 0]} rotation={[0, 0, a]} scale={[0.72, 1.2, 0.55]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color={i % 2 ? '#e0a44d' : '#d96d82'} roughness={0.48} /></mesh> })}
    <mesh position={[0, 0.21, 0.12]}><sphereGeometry args={[0.08, 12, 12]} /><meshStandardMaterial color="#f3d08a" emissive="#f3b562" emissiveIntensity={0.35} /></mesh>
  </group>
}

function WorkspaceCard({ item, index, position, onSelect, reduced }) {
  const group = useRef()
  useFrame((state) => {
    if (!group.current) return
    group.current.position.y = position[1] + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.75 + index) * 0.11)
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3 + index) * 0.12
  })
  return <group ref={group} position={position} onClick={e => { e.stopPropagation(); onSelect?.(item.id) }} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
    <RoundedBox args={[1.35, 1.12, 0.1]} radius={0.1} smoothness={4}><meshStandardMaterial color="#e8e0cf" metalness={0.24} roughness={0.38} /></RoundedBox>
    <mesh position={[0, 0, 0.058]}><planeGeometry args={[1.24, 1.01]} /><meshStandardMaterial color="#26392f" roughness={0.62} /></mesh>
    <WorkspaceModel type={item.type} color={item.color} />
    <mesh position={[0, -0.43, 0.08]}><planeGeometry args={[1.2, 0.21]} /><meshBasicMaterial color="#192820" /></mesh>
    <Html position={[0, -0.43, 0.1]} center distanceFactor={8} style={{ color: '#f3efe5', font: '600 8px Manrope, sans-serif', letterSpacing: '0.07em', whiteSpace: 'nowrap', pointerEvents: 'none' }}>{item.name.toUpperCase()}</Html>
    <pointLight position={[0, 0.1, 0.45]} color={item.color} intensity={0.25} distance={1.4} />
  </group>
}

function PortraitCard({ reduced, compact }) {
  const texture = useTexture('/kanish-portrait.jpeg')
  const card = useRef()
  const baseY = compact ? -1.05 : 0
  useFrame((state) => {
    if (!card.current) return
    card.current.rotation.y = 0
    card.current.position.y = baseY + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.08)
  })
  texture.colorSpace = THREE.SRGBColorSpace
  return <group ref={card} position={[compact ? 0 : 2.35, baseY, 0.35]}>
    <RoundedBox args={[2.18, 3.02, 0.18]} radius={0.14} smoothness={5}><meshStandardMaterial color="#c59c55" metalness={0.62} roughness={0.25} /></RoundedBox>
    <RoundedBox position={[0, 0, 0.11]} args={[2.02, 2.86, 0.045]} radius={0.11} smoothness={4}><meshStandardMaterial color="#f3efe5" metalness={0.12} roughness={0.5} /></RoundedBox>
    <mesh position={[0, 0.07, 0.14]}><planeGeometry args={[1.88, 2.53]} /><meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -1.31, 0.17]}><planeGeometry args={[1.88, 0.28]} /><meshBasicMaterial color="#1d302a" /></mesh>
    <Html position={[0, -1.31, 0.19]} center distanceFactor={7} style={{ color: '#f3efe5', font: '600 8px Manrope, sans-serif', letterSpacing: '0.12em', whiteSpace: 'nowrap', pointerEvents: 'none' }}>KANISH S · AI / ML</Html>
    <mesh position={[0, 0, -0.11]}><planeGeometry args={[2.02, 2.86]} /><meshStandardMaterial color="#b58d4d" metalness={0.68} roughness={0.3} /></mesh>
    <pointLight position={[0, 0, 0.5]} color="#f2d394" intensity={1.1} distance={3.2} />
  </group>
}

function Scene({ reduced, onSelect }) {
  const { size } = useThree()
  const compact = size.width < 760
  const orbit = useRef()
  const centerX = compact ? 0 : 2.35, centerY = compact ? -1.05 : 0
  useFrame((state) => {
    if (!orbit.current) return
    orbit.current.rotation.z = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.16) * 0.012
  })
  const cards = useMemo(() => workspaces.map((item, index) => {
    const a = index * Math.PI * 2 / workspaces.length - Math.PI / 2
    const rx = compact ? 2.05 : 2.75, ry = compact ? 1.72 : 2.0
    return { item, index, position: [centerX + Math.cos(a) * rx, centerY + Math.sin(a) * ry, -0.25 + (index % 2) * 0.08] }
  }), [compact, centerX, centerY])
  return <>
    <color attach="background" args={['#1d302a']} />
    <ambientLight intensity={1.55} />
    <pointLight position={[3, 4, 6]} color="#f2d394" intensity={22} />
    <pointLight position={[-4, -2, 3]} color="#a7c8ad" intensity={15} />
    <Stars radius={55} depth={32} count={reduced ? 220 : 650} factor={1.6} fade speed={reduced ? 0 : 0.12} />
    <group ref={orbit}>
      <mesh position={[centerX, centerY - 1.8, -0.8]}><cylinderGeometry args={[1.5, 1.75, 0.18, 64]} /><meshStandardMaterial color="#b38e4d" metalness={0.62} roughness={0.3} /></mesh>
      <mesh position={[centerX, centerY - 1.65, -0.8]}><cylinderGeometry args={[0.34, 0.48, 0.2, 48]} /><meshStandardMaterial color="#708674" metalness={0.48} roughness={0.34} /></mesh>
      {[1.8, 2.2, 2.65].map((radius, i) => <mesh key={radius} position={[centerX, centerY, -0.6]}><torusGeometry args={[radius, i === 1 ? 0.018 : 0.009, 7, 120]} /><meshStandardMaterial color={i === 1 ? '#c39851' : '#739482'} emissive={i === 1 ? '#c39851' : '#739482'} emissiveIntensity={0.35} transparent opacity={0.72} /></mesh>)}
      {cards.map(({ item, index, position }) => <WorkspaceCard key={item.id} item={item} index={index} position={position} onSelect={onSelect} reduced={reduced} />)}
      <PortraitCard reduced={reduced} compact={compact} />
    </group>
  </>
}

export default function HeroScene({ reduced, onSelect }) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 48 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
    <Scene reduced={reduced} onSelect={onSelect} />
  </Canvas>
}
