import { useEffect, useMemo, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Html, OrbitControls, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'

const days = [
  ['PARIS', 'Arrive'], ['PARIS', 'City tour'], ['ROME', 'Rail journey'], ['VENICE', 'Canals'],
  ['MYKONOS', 'Flight'], ['SANTORINI', 'Sunset'], ['NAXOS', 'Relax'],
]
const stops = [[-1.78, 0.35], [-1.1, 0.88], [-0.42, 0.24], [0.2, 0.82], [0.85, 0.18], [1.42, 0.69], [1.8, 0.3]]

function RouteMap({ activeDay, setActiveDay }) {
  const route = useMemo(() => {
    const vectors = stops.map(([x, y], i) => new THREE.Vector3(x, y, 0.045 + i * 0.006))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vectors), 72, 0.012, 5, false)
  }, [])
  return <group>
    <RoundedBox position={[0, 0.47, -0.02]} args={[4.25, 1.48, 0.035]} radius={0.07} smoothness={4}>
      <meshStandardMaterial color="#183039" roughness={0.7} metalness={0.08} />
    </RoundedBox>
    {[-1.4, -0.7, 0, 0.7, 1.4].map(x => <mesh key={`v${x}`} position={[x, 0.47, 0.005]}>
      <boxGeometry args={[0.006, 1.23, 0.006]} /><meshBasicMaterial color="#6a9691" transparent opacity={0.2} />
    </mesh>)}
    {[0.05, 0.48, 0.9].map(y => <mesh key={`h${y}`} position={[0, y, 0.006]}>
      <boxGeometry args={[3.95, 0.006, 0.006]} /><meshBasicMaterial color="#6a9691" transparent opacity={0.2} />
    </mesh>)}
    <mesh geometry={route}><meshBasicMaterial color="#6bc4b5" transparent opacity={0.85} /></mesh>
    {stops.map(([x, y], i) => <group key={i} position={[x, y, 0.1]} onClick={e => { e.stopPropagation(); setActiveDay(i) }}>
      <mesh position={[0, -0.08, 0]}><coneGeometry args={[0.095, 0.2, 20]} /><meshStandardMaterial color={i === activeDay ? '#e8b85c' : '#78c8b8'} metalness={0.18} roughness={0.35} /></mesh>
      <mesh><sphereGeometry args={[0.12, 20, 16]} /><meshStandardMaterial color={i === activeDay ? '#f2cf83' : '#6db5a7'} emissive={i === activeDay ? '#a0642e' : '#245e59'} emissiveIntensity={0.18} /></mesh>
      <mesh position={[0, 0, 0.13]}><sphereGeometry args={[0.035, 12, 10]} /><meshBasicMaterial color="#fff5d7" /></mesh>
      <Html position={[0, 0.25, 0]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <span className="travel-stop-label">{days[i][0]}</span>
      </Html>
    </group>)}
  </group>
}

function DayTile({ day, index, selected, onClick }) {
  return <group position={[-1.79 + index * 0.595, -0.93, 0.08]} onClick={e => { e.stopPropagation(); onClick(index) }}>
    <RoundedBox args={[0.52, 0.62, 0.055]} radius={0.055} smoothness={4}>
      <meshStandardMaterial color={selected ? '#315e59' : '#203a3b'} emissive={selected ? '#1d5850' : '#000000'} emissiveIntensity={selected ? 0.17 : 0} roughness={0.5} />
    </RoundedBox>
    <Text position={[0, 0.2, 0.034]} fontSize={0.075} color={selected ? '#f0d292' : '#92b7ac'} anchorX="center" anchorY="middle">DAY {index + 1}</Text>
    <Text position={[0, -0.01, 0.034]} fontSize={0.061} color="#f2eee2" anchorX="center" anchorY="middle" maxWidth={0.48} textAlign="center">{day[0]}</Text>
    <Text position={[0, -0.19, 0.034]} fontSize={0.053} color="#c1cfbf" anchorX="center" anchorY="middle" maxWidth={0.48} textAlign="center">{day[1]}</Text>
  </group>
}

function HoloBoard({ activeDay, setActiveDay }) {
  return <group position={[0, 0.45, 0.25]} rotation={[-0.05, 0.03, 0]}>
    <RoundedBox args={[4.65, 3.45, 0.09]} radius={0.14} smoothness={8}>
      <meshStandardMaterial color="#10282c" transparent opacity={0.95} metalness={0.28} roughness={0.4} />
    </RoundedBox>
    <mesh position={[0, 1.66, 0.055]}><boxGeometry args={[4.28, 0.028, 0.015]} /><meshBasicMaterial color="#b99556" /></mesh>
    <Text position={[-1.92, 1.42, 0.065]} fontSize={0.105} color="#e4d7b9" anchorX="left" anchorY="middle" letterSpacing={0.08}>TRAVEL ITINERARY</Text>
    <Text position={[1.94, 1.42, 0.065]} fontSize={0.07} color="#84cabc" anchorX="right" anchorY="middle">7 DAYS  /  6 STOPS</Text>
    <RouteMap activeDay={activeDay} setActiveDay={setActiveDay} />
    <Text position={[-1.92, -0.42, 0.055]} fontSize={0.071} color="#d5e1d3" anchorX="left" anchorY="middle">DAY BY DAY</Text>
    <Text position={[1.92, -0.42, 0.055]} fontSize={0.064} color="#e5c177" anchorX="right" anchorY="middle">{days[activeDay][0]} / {days[activeDay][1]}</Text>
    {days.map((day, i) => <DayTile key={i} day={day} index={i} selected={i === activeDay} onClick={setActiveDay} />)}
    {[[0, 1.65], [0, -1.65]].map(([x, y], i) => <mesh key={i} position={[x, y, 0]}>
      <sphereGeometry args={[0.065, 16, 12]} /><meshStandardMaterial color="#e1bf7c" emissive="#a8773f" emissiveIntensity={0.15} />
    </mesh>)}
  </group>
}

function Airplane() {
  return <group position={[2.7, 1.8, -2.65]} rotation={[0.08, -0.4, -0.02]} scale={0.64}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.14, 2.3, 14]} /><meshStandardMaterial color="#d1d7ce" metalness={0.55} roughness={0.32} /></mesh>
    <mesh position={[0, 0, 0]}><boxGeometry args={[2.5, 0.075, 0.38]} /><meshStandardMaterial color="#c9d2cc" metalness={0.48} roughness={0.35} /></mesh>
    <mesh position={[0, 0, -0.83]}><boxGeometry args={[0.72, 0.06, 0.28]} /><meshStandardMaterial color="#bfcac4" metalness={0.4} roughness={0.35} /></mesh>
    <mesh position={[0, 0.13, -0.82]}><boxGeometry args={[0.08, 0.45, 0.42]} /><meshStandardMaterial color="#859b91" metalness={0.42} roughness={0.38} /></mesh>
    {[-0.72, 0.72].map(x => <mesh key={x} position={[x, -0.08, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.11, 0.11, 0.3, 16]} /><meshStandardMaterial color="#596763" metalness={0.65} roughness={0.38} />
    </mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`window-${i}`} position={[0.105, 0.04, -0.55 + i * 0.19]}>
      <sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color="#9cced1" />
    </mesh>)}
    <mesh position={[0, 0, 1.22]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.09, 0.34, 14]} /><meshStandardMaterial color="#d6d9d0" metalness={0.45} roughness={0.32} /></mesh>
    <mesh position={[0, 0, 1.12]}><sphereGeometry args={[0.11, 14, 10]} /><meshBasicMaterial color="#f3d08a" /></mesh>
  </group>
}

function AirportBackdrop() {
  const sky = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 256
    const ctx = canvas.getContext('2d'), gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#4c7592'); gradient.addColorStop(0.52, '#a8a999'); gradient.addColorStop(0.78, '#e6ad79'); gradient.addColorStop(1, '#77807a')
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height)
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
  return <group>
    <mesh position={[0, 0.55, -3.45]}><planeGeometry args={[12, 6]} /><meshBasicMaterial map={sky} /></mesh>
    <mesh position={[0, -1.1, -3.35]}><planeGeometry args={[12, 0.45]} /><meshBasicMaterial color="#333d3c" /></mesh>
    {[-2.85, -0.95, 0.95, 2.85].map(x => <mesh key={`pane-${x}`} position={[x, 0.5, -3.36]}>
      <boxGeometry args={[1.78, 2.75, 0.025]} /><meshPhysicalMaterial color="#91bec5" transparent opacity={0.11} metalness={0.36} roughness={0.12} transmission={0.18} />
    </mesh>)}
    {[-3.8, -1.9, 0, 1.9, 3.8].map((x, i) => <mesh key={x} position={[x, 0.5, -3.28]}>
      <boxGeometry args={[0.075, 3.9, 0.13]} /><meshStandardMaterial color={i % 2 ? '#556a6b' : '#344d53'} metalness={0.55} roughness={0.38} />
    </mesh>)}
    {[-1.45, 2.45].map(y => <mesh key={y} position={[0, y, -3.27]}>
      <boxGeometry args={[8, 0.09, 0.14]} /><meshStandardMaterial color="#647473" metalness={0.48} roughness={0.4} />
    </mesh>)}
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-3.25 + (i % 6) * 1.3, -0.8 + Math.floor(i / 6) * 0.45, -3.16]}>
      <boxGeometry args={[0.08, 0.08, 0.06]} /><meshBasicMaterial color={i % 3 ? '#e5b375' : '#77b9bb'} />
    </mesh>)}
    {[[-2.65, -1.12, 0.34], [-2.05, -1.18, 0.42], [2.95, -1.13, 0.3]].map(([x, y, s], i) => <group key={`traveler-${i}`} position={[x, y, -2.94]} scale={s}>
      <mesh position={[0, 0.48, 0]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#b5aa91" roughness={0.82} /></mesh>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.16, 0.2, 0.66, 12]} /><meshStandardMaterial color={i === 1 ? '#3d5558' : '#5b5550'} roughness={0.85} /></mesh>
      {[-0.1, 0.1].map(l => <mesh key={l} position={[l, -0.34, 0]}><cylinderGeometry args={[0.055, 0.07, 0.28, 8]} /><meshStandardMaterial color="#333938" /></mesh>)}
      <mesh position={[0.28, -0.18, 0.08]}><boxGeometry args={[0.22, 0.34, 0.18]} /><meshStandardMaterial color="#74665a" roughness={0.75} /></mesh>
    </group>)}
    <Airplane />
  </group>
}

function PhoneAndTable() {
  const wood = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#65513f'; ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 150; i++) {
      const y = (i * 37) % 512, tone = i % 3 ? 'rgba(221,180,124,.09)' : 'rgba(22,17,14,.11)'
      ctx.beginPath(); ctx.moveTo(0, y)
      ctx.bezierCurveTo(130, y + Math.sin(i) * 9, 320, y - Math.cos(i) * 11, 512, y + Math.sin(i * 0.7) * 7)
      ctx.strokeStyle = tone; ctx.lineWidth = i % 8 === 0 ? 2 : 1; ctx.stroke()
    }
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(2.5, 1)
    return texture
  }, [])
  return <group>
    <mesh position={[0, -1.73, 0.7]}><boxGeometry args={[9, 0.18, 4.4]} /><meshStandardMaterial color="#57463a" metalness={0.18} roughness={0.45} /></mesh>
    <mesh position={[0, -1.63, 0.7]}><boxGeometry args={[8.9, 0.035, 4.3]} /><meshStandardMaterial map={wood} metalness={0.14} roughness={0.48} /></mesh>
    <group position={[-1.55, -1.56, 1.82]} rotation={[-Math.PI / 2 + 0.14, 0.05, -0.1]}>
      <RoundedBox args={[1.72, 0.86, 0.14]} radius={0.13} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial color="#141b1d" metalness={0.8} roughness={0.28} />
      </RoundedBox>
      <RoundedBox position={[0, 0, 0.075]} args={[1.57, 0.72, 0.035]} radius={0.09} smoothness={8}>
        <meshStandardMaterial color="#112c32" roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0, 0.097]}><boxGeometry args={[1.35, 0.012, 0.006]} /><meshBasicMaterial color="#66b9b0" /></mesh>
      {[-0.45, -0.15, 0.15, 0.45].map((x, i) => <mesh key={x} position={[x, 0, 0.102]}>
        <sphereGeometry args={[0.048, 14, 12]} /><meshStandardMaterial color={i === 1 ? '#edc374' : '#8bd1c5'} emissive="#295e60" emissiveIntensity={0.2} />
      </mesh>)}
      <mesh position={[0, -0.29, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.065, 0.065, 0.012, 24]} /><meshStandardMaterial color="#d8dcd3" metalness={0.25} roughness={0.3} /></mesh>
      <mesh position={[0.84, 0, 0]}><boxGeometry args={[0.045, 0.22, 0.055]} /><meshStandardMaterial color="#7c8580" metalness={0.8} roughness={0.25} /></mesh>
    </group>
    <group position={[2.75, -1.6, 1.25]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.48, 0.075, 48]} /><meshStandardMaterial color="#e4ded0" roughness={0.28} /></mesh>
      <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.34, 0.28, 0.42, 48, 1, true]} /><meshStandardMaterial color="#ebe3d2" roughness={0.28} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.455, 0]}><cylinderGeometry args={[0.28, 0.28, 0.02, 48]} /><meshStandardMaterial color="#704b34" roughness={0.2} /></mesh>
      <mesh position={[0.45, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.17, 0.045, 12, 32]} /><meshStandardMaterial color="#e7dfd1" roughness={0.3} /></mesh>
    </group>
    <mesh position={[-1.1, -1.15, 0.9]}><coneGeometry args={[0.035, 0.55, 8]} /><meshBasicMaterial color="#80d5cf" transparent opacity={0.28} /></mesh>
    <pointLight position={[-1.1, -1.15, 0.9]} color="#77d0c7" intensity={8} distance={4} />
  </group>
}

function TouristScene() {
  const { size, camera } = useThree()
  const compact = size.width < 680
  const [activeDay, setActiveDay] = useState(0)
  useEffect(() => {
    camera.position.set(0, 0.45, compact ? 12.6 : 10.2)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, compact])
  return <>
    <color attach="background" args={['#233239']} />
    <fog attach="fog" args={['#233239', 11, 24]} />
    <ambientLight intensity={0.9} />
    <pointLight position={[-2, 3.5, 5]} color="#e9c99b" intensity={36} castShadow />
    <pointLight position={[4, 1.8, 1]} color="#80b7b0" intensity={17} />
    <AirportBackdrop />
    <PhoneAndTable />
    <HoloBoard activeDay={activeDay} setActiveDay={setActiveDay} />
    <OrbitControls enablePan={false} enableDamping dampingFactor={0.07} minDistance={8} maxDistance={15}
      minPolarAngle={Math.PI * 0.34} maxPolarAngle={Math.PI * 0.66} />
  </>
}

export default function TouristWorkspace() {
  return <figure className="tourist-workspace" aria-label="Interactive 3D travel itinerary workspace">
    <Canvas dpr={[1, 1.5]} shadows camera={{ position: [0, 0.45, 10.2], fov: 42 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <TouristScene />
    </Canvas>
    <figcaption>DRAG TO EXPLORE <span>TRAVEL ITINERARY / DAY BY DAY</span></figcaption>
  </figure>
}
