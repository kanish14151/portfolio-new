import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, RoundedBox, Stars, Text } from '@react-three/drei'
import * as THREE from 'three'

function TubePath({ points, color, radius = 0.012, opacity = 0.8 }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 36, radius, 6, false), [points, radius])
  return <mesh geometry={geometry}><meshBasicMaterial color={color} transparent opacity={opacity} /></mesh>
}

function AnatomicalVessel({ points, color, radius }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 44, radius, 10, false), [points, radius])
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshPhysicalMaterial color={color} roughness={0.36} metalness={0.015} clearcoat={0.32} clearcoatRoughness={0.3} />
  </mesh>
}

function Heart() {
  const modelScale = 0.82
  const heart = useMemo(() => {
    const rows = 36, sides = 48, positions = [], colors = [], indices = []
    const tissue = new THREE.Color('#962c3a'), lit = new THREE.Color('#df695e'), shadow = new THREE.Color('#571d30')
    for (let iy = 0; iy <= rows; iy++) {
      const t = iy / rows, angle = Math.PI * t
      const y = 0.72 - 1.62 * t
      const form = Math.pow(Math.sin(angle), 0.68) * (1.2 - 0.42 * t)
      for (let ix = 0; ix <= sides; ix++) {
        const phi = ix / sides * Math.PI * 2
        const lobe = 1 + 0.08 * Math.cos(phi * 2 + 0.4) * Math.sin(angle)
        const x = 0.78 * form * Math.cos(phi) * lobe + 0.12 * t
        const z = 0.57 * form * Math.sin(phi) * (1 + 0.06 * Math.cos(phi * 3))
        positions.push(x, y, z)
        const frontLight = Math.max(0, Math.sin(phi)) * 0.42 + Math.max(0, Math.cos(phi)) * 0.08
        const color = shadow.clone().lerp(tissue, 0.34 + frontLight).lerp(lit, frontLight * 0.4 + (1 - t) * 0.04)
        colors.push(color.r, color.g, color.b)
        if (iy < rows && ix < sides) {
          const a = iy * (sides + 1) + ix, b = a + sides + 1
          indices.push(a, a + 1, b, a + 1, b + 1, b)
        }
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.setIndex(indices); geometry.computeVertexNormals()
    return geometry
  }, [])
  const pulse = useRef()
  useFrame((state) => {
    if (!pulse.current) return
    const time = state.clock.elapsedTime
    const phase = time % 0.88
    const firstBeat = Math.exp(-Math.pow((phase - 0.1) / 0.055, 2)) * 0.105
    const secondBeat = Math.exp(-Math.pow((phase - 0.28) / 0.07, 2)) * 0.052
    pulse.current.scale.setScalar(modelScale * (1 + firstBeat + secondBeat))
    pulse.current.position.y = 0.78 + Math.sin(time * 0.72) * 0.16
    pulse.current.position.z = 0.67 + Math.sin(time * 0.48) * 0.045
    pulse.current.rotation.y = Math.sin(time * 0.38) * 0.055
  })
  return <group ref={pulse} position={[0.14, 0.78, 0.67]} scale={modelScale} rotation={[0, 0, 0.14]}>
    <mesh geometry={heart} castShadow receiveShadow>
      <meshPhysicalMaterial vertexColors roughness={0.48} metalness={0.01} clearcoat={0.22} clearcoatRoughness={0.36} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[-0.34, 0.43, 0.08]} scale={[0.37, 0.31, 0.34]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial color="#a64b50" roughness={0.46} clearcoat={0.2} /></mesh>
    <mesh position={[0.31, 0.45, 0.07]} scale={[0.34, 0.29, 0.32]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial color="#ad4c50" roughness={0.46} clearcoat={0.2} /></mesh>
    <AnatomicalVessel color="#a92f39" radius={0.155} points={[[0.12, 0.5, -0.08], [0.04, 0.88, -0.1], [-0.02, 1.22, -0.1], [0.13, 1.48, -0.12], [0.5, 1.5, -0.12], [0.69, 1.25, -0.1], [0.63, 0.96, -0.08]]} />
    <AnatomicalVessel color="#aa3038" radius={0.067} points={[[0.05, 1.37, -0.1], [-0.02, 1.64, -0.1], [-0.01, 1.86, -0.12]]} />
    <AnatomicalVessel color="#b33a40" radius={0.064} points={[[0.25, 1.48, -0.12], [0.24, 1.75, -0.14], [0.22, 1.9, -0.14]]} />
    <AnatomicalVessel color="#a92f39" radius={0.061} points={[[0.46, 1.46, -0.12], [0.53, 1.7, -0.14], [0.57, 1.84, -0.14]]} />
    <AnatomicalVessel color="#285f91" radius={0.12} points={[[-0.56, 1.85, -0.16], [-0.56, 1.45, -0.08], [-0.54, 0.98, 0.02], [-0.42, 0.72, 0.12]]} />
    <AnatomicalVessel color="#326f9f" radius={0.15} points={[[0.0, 0.42, 0.22], [0.02, 0.78, 0.31], [0.33, 1.02, 0.33], [0.76, 1.03, 0.28], [1.22, 0.91, 0.2], [1.48, 0.7, 0.13]]} />
    <AnatomicalVessel color="#367aa5" radius={0.093} points={[[0.39, 1.0, 0.32], [0.08, 1.17, 0.24], [-0.33, 1.16, 0.14], [-0.75, 1.02, 0.05]]} />
    <AnatomicalVessel color="#b55552" radius={0.062} points={[[0.56, 0.72, 0.31], [0.82, 0.54, 0.27], [1.08, 0.43, 0.16]]} />
    <AnatomicalVessel color="#b55552" radius={0.056} points={[[-0.31, 0.72, 0.3], [-0.57, 0.55, 0.22], [-0.84, 0.47, 0.1]]} />
    <AnatomicalVessel color="#2a6594" radius={0.029} points={[[0.04, 0.36, 0.51], [0.29, 0.18, 0.48], [0.42, -0.12, 0.42], [0.3, -0.46, 0.3], [0.08, -0.7, 0.16]]} />
    <AnatomicalVessel color="#367da7" radius={0.021} points={[[0.29, 0.18, 0.48], [0.56, 0.06, 0.34], [0.68, -0.18, 0.23]]} />
    <AnatomicalVessel color="#367da7" radius={0.019} points={[[0.4, -0.1, 0.43], [0.64, -0.34, 0.29], [0.55, -0.58, 0.19]]} />
    <AnatomicalVessel color="#3981aa" radius={0.026} points={[[-0.05, 0.32, 0.49], [-0.3, 0.12, 0.47], [-0.42, -0.18, 0.39], [-0.24, -0.55, 0.23]]} />
    <AnatomicalVessel color="#32749e" radius={0.018} points={[[-0.3, 0.12, 0.47], [-0.58, 0.02, 0.33], [-0.63, -0.24, 0.2]]} />
    <AnatomicalVessel color="#32749e" radius={0.017} points={[[-0.42, -0.18, 0.39], [-0.63, -0.4, 0.27], [-0.54, -0.62, 0.18]]} />
  </group>
}

function Qubit({ x, z, index, selected, onSelect }) {
  const node = useRef()
  const color = index % 7 === 0 ? '#efae59' : index % 2 ? '#63d5ea' : '#9784f1'
  useFrame((state) => { if (node.current) node.current.scale.setScalar(0.9 + (selected ? 0.14 : 0.07) * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 2 + index))) })
  return <group position={[x, -1.02, z]} onClick={e => { e.stopPropagation(); onSelect(index) }}>
    <mesh ref={node}>
      <sphereGeometry args={[0.075, 18, 14]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={selected ? 0.78 : 0.38} roughness={0.24} metalness={0.18} />
    </mesh>
    {selected && <mesh><sphereGeometry args={[0.14, 18, 14]} /><meshBasicMaterial color={color} transparent opacity={0.13} /></mesh>}
  </group>
}

function QuantumChip({ active, setActive, compact }) {
  const traces = useMemo(() => {
    const paths = []
    for (let i = -3; i <= 3; i++) {
      const q = i * 0.27
      paths.push([[q, -1.12, -0.82], [q * 1.3, -1.12, -1.25], [0, -1.12, -1.93]])
      paths.push([[q, -1.12, 0.82], [q * 1.3, -1.12, 1.25], [0, -1.12, 1.93]])
      paths.push([[-0.82, -1.12, q], [-1.25, -1.12, q * 1.3], [-1.93, -1.12, 0]])
      paths.push([[0.82, -1.12, q], [1.25, -1.12, q * 1.3], [1.93, -1.12, 0]])
    }
    return paths
  }, [])
  const modules = [[0, -2.1, 'QUBITS'], [2.1, 0, 'READOUT'], [0, 2.1, 'CONTROL'], [-2.1, 0, 'I/O']]
  return <group position={[0, compact ? 0.07 : 0.4, -2.2]} scale={compact ? 0.8 : 1} rotation={[0, Math.PI / 4, 0]}>
    <RoundedBox position={[0, -1.7, 0.1]} args={[6.3, 0.22, 6.3]} radius={0.22} smoothness={8}>
      <meshStandardMaterial color="#17252b" metalness={0.66} roughness={0.38} />
    </RoundedBox>
    <mesh position={[0, -1.56, 0.1]}><boxGeometry args={[5.8, 0.06, 5.8]} /><meshStandardMaterial color="#667782" metalness={0.7} roughness={0.3} /></mesh>
    <RoundedBox position={[0, -1.49, 0.1]} args={[4.2, 0.2, 4.2]} radius={0.18} smoothness={8}>
      <meshStandardMaterial color="#283a42" metalness={0.72} roughness={0.28} />
    </RoundedBox>
    <RoundedBox position={[0, -1.34, 0.1]} args={[3.45, 0.17, 3.45]} radius={0.14} smoothness={6}>
      <meshStandardMaterial color="#16212a" metalness={0.78} roughness={0.25} />
    </RoundedBox>
    <mesh position={[0, -1.24, 0.1]}><boxGeometry args={[2.8, 0.035, 2.8]} /><meshStandardMaterial color="#101b24" metalness={0.55} roughness={0.26} /></mesh>
    <mesh position={[0, -1.24, 0.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.1, 0.018, 6, 64]} /><meshBasicMaterial color="#58c6d7" transparent opacity={0.65} /></mesh>
    {modules.map(([x, z, label], i) => <group key={label} position={[x, -1.2, z]}>
      <RoundedBox args={[1.12, 0.16, 0.86]} radius={0.08} smoothness={6}>
        <meshStandardMaterial color={i % 2 ? '#263b44' : '#1d3038'} metalness={0.76} roughness={0.26} />
      </RoundedBox>
      <mesh position={[0, 0.09, 0]}><boxGeometry args={[0.82, 0.025, 0.62]} /><meshStandardMaterial color="#101a22" metalness={0.54} roughness={0.28} /></mesh>
      {Array.from({ length: 5 }, (_, j) => <mesh key={j} position={[-0.28 + j * 0.14, 0.11, -0.12 + (j % 2) * 0.24]}>
        <boxGeometry args={[0.065, 0.025, 0.06]} /><meshStandardMaterial color={j % 2 ? '#b6a26d' : '#71889b'} metalness={0.72} roughness={0.25} />
      </mesh>)}
      <Text position={[0, 0.115, 0.31]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.075} color="#d8c790" anchorX="center" anchorY="middle" letterSpacing={0.12}>{label}</Text>
    </group>)}
    {traces.map((points, i) => <TubePath key={i} points={points} color={i % 2 ? '#5d7de0' : '#59c9d0'} radius={0.012} opacity={0.68} />)}
    {Array.from({ length: 49 }, (_, i) => {
      const row = Math.floor(i / 7), col = i % 7
      return <Qubit key={i} index={i} x={(col - 3) * 0.27} z={(row - 3) * 0.27 + 0.1} selected={active === i} onSelect={setActive} />
    })}
    {Array.from({ length: 28 }, (_, i) => {
      const side = Math.floor(i / 7), step = i % 7
      const edge = -2.4 + step * 0.8
      const position = side === 0 ? [edge, -1.53, -2.92] : side === 1 ? [edge, -1.53, 3.12] : side === 2 ? [-2.92, -1.53, edge] : [3.12, -1.53, edge]
      return <mesh key={`pin${i}`} position={position}>
        <boxGeometry args={side < 2 ? [0.08, 0.12, 0.28] : [0.28, 0.12, 0.08]} /><meshStandardMaterial color="#d1a85e" metalness={0.78} roughness={0.27} />
      </mesh>
    })}
    <Text position={[0, -1.12, 1.28]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.12} color="#d7c58e" anchorX="center" anchorY="middle" letterSpacing={0.14}>Q · SHIELD X</Text>
  </group>
}

function Hud({ position, title, value, tint = '#72cddd' }) {
  return <Html position={position} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
    <div className="quantum-hud" style={{ '--quantum-tint': tint }}><span>{title}</span><strong>{value}</strong></div>
  </Html>
}

function QuantumScene() {
  const { camera, size } = useThree()
  const compact = size.width < 680
  const [active, setActive] = useState(24)
  useEffect(() => {
    camera.position.set(0, compact ? 0.85 : 1.1, compact ? 15.5 : 11.6)
    camera.lookAt(0, -0.1, 0)
    camera.updateProjectionMatrix()
  }, [camera, compact])
  return <>
    <color attach="background" args={['#111c25']} />
    <fog attach="fog" args={['#111c25', 12, 27]} />
    <ambientLight intensity={0.78} />
    <pointLight position={[-4, 5, 5]} color="#76cbd8" intensity={38} castShadow />
    <pointLight position={[3, 2, 3]} color="#e38862" intensity={22} />
    <pointLight position={[0, -1, -5]} color="#7e74e8" intensity={24} />
    <Stars radius={42} depth={22} count={compact ? 220 : 520} factor={2} fade speed={0.12} />
    <mesh position={[0, -1.48, -2.75]}><boxGeometry args={[9, 0.16, 6]} /><meshStandardMaterial color="#17232c" metalness={0.58} roughness={0.45} /></mesh>
    <Heart />
    <QuantumChip active={active} setActive={setActive} compact={compact} />
    <Hud position={[compact ? -1.85 : -2.65, 1.98, 0.1]} title="HYBRID MODEL" value="CLASSICAL + QUANTUM" tint="#e6bd72" />
    <Hud position={[compact ? 1.85 : 2.6, 1.86, 0.1]} title="HEALTH VECTOR" value="CARDIAC / PULMONARY" tint="#78d5df" />
    <Hud position={[compact ? 1.9 : 2.75, -0.2, 0.4]} title="QUBIT SELECTED" value={`Q${String(active + 1).padStart(2, '0')} · LIVE STATE`} tint="#b4a1f4" />
    <OrbitControls enablePan={false} enableDamping dampingFactor={0.065} minDistance={8.5} maxDistance={16}
      minPolarAngle={Math.PI * 0.32} maxPolarAngle={Math.PI * 0.68} />
  </>
}

export default function QuantumWorkspace() {
  return <figure className="quantum-workspace" aria-label="Interactive 3D Q-SHIELD X quantum healthcare workspace">
    <Canvas dpr={[1, 1.5]} shadows camera={{ position: [0, 1.1, 11.6], fov: 42 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <QuantumScene />
    </Canvas>
    <figcaption>DRAG TO EXPLORE · CLICK A QUBIT <span>HYBRID QUANTUM HEALTHCARE MODEL</span></figcaption>
  </figure>
}
