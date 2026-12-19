import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, RoundedBox, Stars } from '@react-three/drei'
import * as THREE from 'three'

const CUP_PROFILE = [
  new THREE.Vector2(0, 0), new THREE.Vector2(0.22, 0), new THREE.Vector2(0.25, 0.07),
  new THREE.Vector2(0.16, 0.2), new THREE.Vector2(0.31, 0.5), new THREE.Vector2(0.39, 0.61),
  new THREE.Vector2(0.4, 0.72), new THREE.Vector2(0.35, 0.76), new THREE.Vector2(0.3, 0.65),
  new THREE.Vector2(0.12, 0.37), new THREE.Vector2(0.08, 0.22), new THREE.Vector2(0, 0.2),
]

function FloatingTrophy({ item, index, position, selected, onSelect, reduced }) {
  const cup = useRef()
  useFrame((state) => {
    if (!cup.current) return
    cup.current.position.y = 0.54 + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.09)
    cup.current.rotation.y = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.3 + index * 1.3) * 0.18
  })
  const choose = e => { e.stopPropagation(); onSelect(item.id) }
  const color = new THREE.Color(item.color || '#d7a94f')
  return <group position={position} onClick={choose} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
    <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.66, 0.74, 0.16, 40]} /><meshStandardMaterial color="#25352e" metalness={0.65} roughness={0.35} /></mesh>
    <mesh position={[0, 0.08, 0]}><torusGeometry args={[0.58, 0.018, 8, 40]} /><meshStandardMaterial color={color} metalness={0.7} roughness={0.25} /></mesh>
    <group ref={cup}>
      <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.105, 0.14, 0.38, 20]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.22} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.2, 0.25, 0.08, 24]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.2} /></mesh>
      <mesh position={[0, 0.54, 0]}><latheGeometry args={[CUP_PROFILE, 40]} /><meshStandardMaterial color={color} metalness={0.82} roughness={0.2} emissive={selected ? item.color : '#000000'} emissiveIntensity={selected ? 0.14 : 0} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 0.39, 1.13, 0]} rotation={[0, 0, side * 0.05]} scale={[0.75, 1.05, 0.68]}>
        <torusGeometry args={[0.22, 0.036, 10, 28]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </mesh>)}
      <mesh position={[0, 1.3, 0]}><torusGeometry args={[0.39, 0.026, 8, 40]} /><meshStandardMaterial color={selected ? '#fff0b3' : color} metalness={0.8} roughness={0.18} /></mesh>
      <mesh position={[0, 0.88, 0.34]}><icosahedronGeometry args={[0.11, 1]} /><meshStandardMaterial color="#fff0b3" metalness={0.42} roughness={0.22} /></mesh>
    </group>
    <RoundedBox position={[0, -0.15, 0]} args={[0.58, 0.12, 0.46]} radius={0.035} smoothness={4}>
      <meshStandardMaterial color="#17231e" metalness={0.45} roughness={0.34} />
    </RoundedBox>
    <mesh position={[0, -0.215, 0.236]}><boxGeometry args={[0.24, 0.012, 0.008]} /><meshBasicMaterial color={item.color || '#d7a94f'} /></mesh>
  </group>
}

function TrophyStage({ items, selectedId, onSelect, reduced }) {
  const { size, camera } = useThree()
  const compact = size.width < 680
  useEffect(() => {
    camera.position.set(0, compact ? 0.35 : 0.2, compact ? 13 : 14)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, compact])
  return <>
    <color attach="background" args={['#111d19']} />
    <fog attach="fog" args={['#111d19', 11, 25]} />
    <ambientLight intensity={0.8} />
    <pointLight position={[-5, 7, 6]} color="#f2c978" intensity={48} />
    <pointLight position={[6, 3, -4]} color="#c27e4f" intensity={32} />
    <pointLight position={[0, -2, 5]} color="#789781" intensity={15} />
    <Stars radius={35} depth={22} count={compact ? 260 : 650} factor={2} fade speed={reduced ? 0 : 0.12} />
    <mesh position={[0, -1.65, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 30]} /><meshStandardMaterial color="#18251f" metalness={0.28} roughness={0.68} />
    </mesh>
    {[4.2, 5.1, 6].map((radius, i) => <mesh key={radius} position={[0, 0.1 - i * 0.08, -1.4]}>
      <torusGeometry args={[radius, 0.008, 5, 160]} /><meshBasicMaterial color={i === 1 ? '#d7a94f' : '#617761'} transparent opacity={0.32} />
    </mesh>)}
    {items.map((item, i) => {
      const column = compact ? 2 : 4, col = i % column, row = Math.floor(i / column)
      const x = compact ? (col ? 1.18 : -1.18) : (col - 1.5) * 2.45
      const y = compact ? 2.5 - row * 1.62 : (row ? -1.35 : 1.25)
      return <FloatingTrophy key={item.id} item={item} index={i} selected={selectedId === item.id} onSelect={onSelect} position={[x, y, 0]} reduced={reduced} />
    })}
    <OrbitControls enablePan={false} enableZoom={false} enableDamping dampingFactor={0.07}
      minPolarAngle={Math.PI * 0.38} maxPolarAngle={Math.PI * 0.62} />
  </>
}

export default function TrophyRoom({ items, selectedId, onSelect, reduced = false }) {
  return <div className="trophy-scene">
    <Canvas dpr={[1, 1.4]} camera={{ position: [0, 0.2, 14], fov: 38 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <TrophyStage items={items} selectedId={selectedId} onSelect={onSelect} reduced={reduced} />
    </Canvas>
    <span className="scene-hint">DRAG TO LOOK AROUND · SELECT A TROPHY</span>
  </div>
}
