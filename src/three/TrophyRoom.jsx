import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

function FloatingMedal({ item, index, position, selected, onSelect, reduced }) {
  const medal = useRef()
  const jewel = useRef()
  const baseY = position[1]
  useFrame((state) => {
    if (!medal.current) return
    medal.current.position.y = baseY + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.75 + index) * 0.1)
    medal.current.rotation.y = reduced ? 0 : state.clock.elapsedTime * (0.22 + (index % 3) * 0.035) + index * 0.7
    medal.current.rotation.z = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.45 + index) * 0.025
    if (jewel.current) {
      jewel.current.rotation.y = reduced ? 0 : state.clock.elapsedTime * 0.9
      const pulse = reduced ? 1 : 1 + Math.sin(state.clock.elapsedTime * 2.4 + index) * 0.08
      jewel.current.scale.setScalar(pulse)
    }
  })
  const choose = e => { e.stopPropagation(); onSelect(item.id) }
  const color = new THREE.Color(item.color || '#d7a94f')
  const ribbon = new THREE.Shape()
  ribbon.moveTo(-0.2, 0.25); ribbon.lineTo(0.2, 0.25); ribbon.lineTo(0.16, -0.5)
  ribbon.lineTo(0, -0.38); ribbon.lineTo(-0.16, -0.5); ribbon.closePath()
  const star = new THREE.Shape()
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * i / 8 - Math.PI / 2, r = i % 2 ? 0.105 : 0.23
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    if (!i) star.moveTo(x, y); else star.lineTo(x, y)
  }
  star.closePath()
  return <group ref={medal} position={position} onClick={choose} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
    <mesh position={[-0.2, 0.65, -0.1]} rotation={[0, 0, 0.12]}><shapeGeometry args={[ribbon]} /><meshStandardMaterial color={item.color || '#d7a94f'} metalness={0.42} roughness={0.38} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.2, 0.65, -0.11]} rotation={[0, 0, -0.12]}><shapeGeometry args={[ribbon]} /><meshStandardMaterial color={item.color || '#d7a94f'} metalness={0.42} roughness={0.38} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.72, 0.72, 0.16, 64]} /><meshStandardMaterial color="#bd9b55" metalness={0.58} roughness={0.28} /></mesh>
    <mesh position={[0, 0.14, 0.09]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.64, 0.64, 0.035, 64]} /><meshStandardMaterial color={color} metalness={0.84} roughness={0.2} emissive={selected ? item.color : '#000000'} emissiveIntensity={selected ? 0.18 : 0} /></mesh>
    {[0.58, 0.49, 0.36].map((radius, i) => <mesh key={radius} position={[0, 0.14, 0.12 + i * 0.008]}><torusGeometry args={[radius, i === 2 ? 0.025 : 0.018, 8, 64]} /><meshStandardMaterial color={i === 1 ? '#f6e4ad' : color} metalness={0.9} roughness={0.18} /></mesh>)}
    <mesh position={[0, 0.14, 0.145]}><shapeGeometry args={[star]} /><meshStandardMaterial color="#fff0b3" metalness={0.55} roughness={0.22} /></mesh>
    <mesh position={[0, 0.14, 0.17]}><torusGeometry args={[0.17, 0.018, 8, 40]} /><meshStandardMaterial color="#fff0b3" metalness={0.8} roughness={0.2} /></mesh>
    <group ref={jewel} position={[0, 0.14, 0.23]}>
      <pointLight color={item.color || '#d7a94f'} intensity={selected ? 4 : 2} distance={1.8} decay={2} />
      <mesh><sphereGeometry args={[0.24, 20, 20]} /><meshBasicMaterial color={item.color || '#d7a94f'} transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <mesh><dodecahedronGeometry args={[0.17, 0]} /><meshPhysicalMaterial color={item.color || '#d7a94f'} metalness={0.12} roughness={0.045} clearcoat={1} clearcoatRoughness={0.025} emissive={item.color || '#d7a94f'} emissiveIntensity={selected ? 1.25 : 0.78} /></mesh>
      <mesh position={[0, 0, 0.04]}><octahedronGeometry args={[0.085, 0]} /><meshStandardMaterial color="#fff8dc" metalness={0.05} roughness={0.035} emissive="#fff0b3" emissiveIntensity={selected ? 1.6 : 1.05} /></mesh>
    </group>
    {Array.from({ length: 8 }, (_, i) => {
      const angle = i * Math.PI / 4, x = Math.cos(angle) * 0.47, y = 0.14 + Math.sin(angle) * 0.47
      return <mesh key={i} position={[x, y, 0.145]}><octahedronGeometry args={[0.045, 0]} /><meshStandardMaterial color={i % 2 ? '#fff1c2' : item.color || '#d7a94f'} metalness={0.12} roughness={0.06} emissive={item.color || '#d7a94f'} emissiveIntensity={0.62} /></mesh>
    })}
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
    <color attach="background" args={['#293b33']} />
    <fog attach="fog" args={['#293b33', 11, 25]} />
    <ambientLight intensity={0.8} />
    <pointLight position={[-5, 7, 6]} color="#f2c978" intensity={48} />
    <pointLight position={[6, 3, -4]} color="#c27e4f" intensity={32} />
    <pointLight position={[0, -2, 5]} color="#789781" intensity={15} />
    <Stars radius={35} depth={22} count={compact ? 260 : 650} factor={2} fade speed={reduced ? 0 : 0.12} />
    <mesh position={[0, -1.65, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 30]} /><meshStandardMaterial color="#3b4b40" metalness={0.18} roughness={0.72} />
    </mesh>
    {[4.2, 5.1, 6].map((radius, i) => <mesh key={radius} position={[0, 0.1 - i * 0.08, -1.4]}>
      <torusGeometry args={[radius, 0.008, 5, 160]} /><meshBasicMaterial color={i === 1 ? '#d7a94f' : '#617761'} transparent opacity={0.32} />
    </mesh>)}
    {items.map((item, i) => {
      const column = compact ? 2 : 4, col = i % column, row = Math.floor(i / column)
      const x = compact ? (col ? 1.18 : -1.18) : (col - 1.5) * 2.45
      const y = compact ? 2.5 - row * 1.62 : (row ? -0.6 : 1.25)
      return <FloatingMedal key={item.id} item={item} index={i} selected={selectedId === item.id} onSelect={onSelect} position={[x, y, 0]} reduced={reduced} />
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
    <span className="scene-hint">DRAG TO LOOK AROUND · SELECT A MEDAL</span>
  </div>
}
