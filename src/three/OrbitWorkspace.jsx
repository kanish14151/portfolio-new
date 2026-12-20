import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, RoundedBox, Stars } from '@react-three/drei'
import * as THREE from 'three'

function makeEarthMap() {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512
  const ctx = canvas.getContext('2d')
  const ocean = ctx.createLinearGradient(0, 0, 0, 512)
  ocean.addColorStop(0, '#0d3855'); ocean.addColorStop(0.48, '#0a526d'); ocean.addColorStop(1, '#092e4b')
  ctx.fillStyle = ocean; ctx.fillRect(0, 0, 1024, 512)
  const continents = [
    [[95,110],[145,73],[214,81],[250,112],[225,142],[245,181],[211,211],[184,258],[144,240],[120,198],[91,172]],
    [[224,257],[263,278],[278,320],[263,370],[285,409],[264,465],[235,438],[224,380],[206,331]],
    [[439,117],[474,93],[512,109],[529,136],[505,162],[468,153]],
    [[472,173],[518,166],[551,199],[545,246],[523,280],[515,332],[490,371],[470,326],[456,273],[448,226]],
    [[529,123],[597,91],[673,96],[733,123],[787,111],[858,143],[835,183],[788,196],[747,176],[713,212],[676,197],[641,231],[609,204],[578,213],[553,185]],
    [[738,303],[782,284],[824,302],[841,346],[815,383],[769,369],[747,342]],
    [[350,462],[424,449],[515,456],[604,449],[686,461],[653,482],[441,487]],
  ]
  continents.forEach((shape, i) => {
    ctx.beginPath(); shape.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath()
    ctx.fillStyle = i % 2 ? '#8a9a70' : '#9d986d'; ctx.fill()
    ctx.strokeStyle = '#b6aa77'; ctx.lineWidth = 2; ctx.stroke()
    for (let k = 0; k < 18; k++) {
      const [x, y] = shape[(k * 3) % shape.length]
      ctx.fillStyle = k % 2 ? '#4c7d70' : '#c5a674'
      ctx.beginPath(); ctx.arc(x + Math.sin(k) * 13, y + Math.cos(k * 2) * 10, 3 + k % 4, 0, Math.PI * 2); ctx.fill()
    }
  })
  for (let i = 0; i < 26; i++) {
    const y = i * 19.5
    ctx.strokeStyle = i % 2 ? 'rgba(77,207,218,.045)' : 'rgba(255,255,255,.025)'
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function Earth() {
  const globe = useRef()
  const map = useMemo(makeEarthMap, [])
  const network = useMemo(() => {
    const pts = [], lines = [], count = 96
    const coords = Array.from({ length: count }, (_, i) => {
      const y = 1 - 2 * (i + 0.5) / count, r = Math.sqrt(1 - y * y), theta = i * Math.PI * (3 - Math.sqrt(5))
      return new THREE.Vector3(1.57 * Math.cos(theta) * r, 1.57 * y, 1.57 * Math.sin(theta) * r)
    })
    coords.forEach((p, i) => {
      pts.push(p.x, p.y, p.z)
      for (let j = i + 1; j < count; j++) if (p.distanceTo(coords[j]) < 0.62) lines.push(p.x, p.y, p.z, coords[j].x, coords[j].y, coords[j].z)
    })
    return { points: new Float32Array(pts), lines: new Float32Array(lines) }
  }, [])
  useFrame((_, delta) => { if (globe.current) globe.current.rotation.y += delta * 0.035 })
  return <group ref={globe}>
    <mesh><sphereGeometry args={[1.5, 80, 64]} /><meshStandardMaterial map={map} roughness={0.9} metalness={0.04} /></mesh>
    <mesh scale={1.012}><sphereGeometry args={[1.5, 48, 40]} /><meshBasicMaterial color="#62dce4" wireframe transparent opacity={0.11} /></mesh>
    <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[network.lines, 3]} /></bufferGeometry>
      <lineBasicMaterial color="#57dcdf" transparent opacity={0.28} /></lineSegments>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[network.points, 3]} /></bufferGeometry>
      <pointsMaterial color="#a0ffff" size={0.033} sizeAttenuation transparent opacity={0.85} /></points>
    <mesh scale={1.065}><sphereGeometry args={[1.5, 48, 36]} /><meshBasicMaterial color="#38bcd0" transparent opacity={0.055} side={THREE.BackSide} /></mesh>
  </group>
}

function Satellite({ selected, onSelect }) {
  return <group onClick={e => { e.stopPropagation(); onSelect() }} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
    <RoundedBox args={[0.34, 0.25, 0.3]} radius={0.045} smoothness={4}>
      <meshStandardMaterial color="#c5c8bd" metalness={0.72} roughness={0.29} emissive={selected ? '#4f8d8d' : '#000000'} emissiveIntensity={selected ? 0.22 : 0} />
    </RoundedBox>
    <mesh position={[0, 0, 0.17]}><boxGeometry args={[0.18, 0.13, 0.025]} /><meshStandardMaterial color="#31495b" metalness={0.55} roughness={0.28} /></mesh>
    {[-1, 1].map(side => <group key={side} position={[side * 0.49, 0, 0]}>
      <mesh><boxGeometry args={[0.59, 0.34, 0.035]} /><meshStandardMaterial color="#17364b" metalness={0.7} roughness={0.3} /></mesh>
      {[-0.19, -0.06, 0.07, 0.2].map(x => <mesh key={x} position={[x, 0, 0.021]}>
        <boxGeometry args={[0.012, 0.3, 0.008]} /><meshBasicMaterial color="#71a9bb" />
      </mesh>)}
      <mesh position={[0, 0, 0.023]}><boxGeometry args={[0.55, 0.012, 0.008]} /><meshBasicMaterial color="#a5c7c6" /></mesh>
    </group>)}
    <mesh position={[0, 0.19, 0]}><cylinderGeometry args={[0.025, 0.025, 0.28, 10]} /><meshStandardMaterial color="#adb8b2" metalness={0.8} roughness={0.26} /></mesh>
    <mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.052, 12, 10]} /><meshStandardMaterial color="#d9bb73" metalness={0.55} roughness={0.3} /></mesh>
    <mesh position={[0, 0.47, 0]}><torusGeometry args={[0.11, 0.009, 4, 20]} /><meshBasicMaterial color="#72d9dc" transparent opacity={0.6} /></mesh>
  </group>
}

function OrbitingSatellite({ index, radius, inclination, speed, selected, onSelect }) {
  const orbit = useRef()
  useFrame((_, delta) => { if (orbit.current) orbit.current.rotation.y += delta * speed })
  return <group ref={orbit} rotation={[inclination, 0, inclination * 0.36]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.008, 5, 128]} /><meshBasicMaterial color={index % 2 ? '#63c8ce' : '#778b9f'} transparent opacity={0.38} />
    </mesh>
    <group position={[radius, 0, 0]} rotation={[0.15 * index, 0, Math.PI / 2]}>
      <Satellite selected={selected} onSelect={onSelect} />
    </group>
  </group>
}

function OrbitScene() {
  const { size, camera } = useThree()
  const compact = size.width < 680
  const [active, setActive] = useState(2)
  useEffect(() => {
    camera.position.set(0, compact ? 0.55 : 0.45, compact ? 13.6 : 10.7)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, compact])
  return <>
    <color attach="background" args={['#0a101a']} />
    <fog attach="fog" args={['#0a101a', 12, 28]} />
    <ambientLight intensity={0.58} />
    <pointLight position={[-4, 4, 5]} color="#70d6df" intensity={32} />
    <pointLight position={[4, 2, -3]} color="#d49d66" intensity={14} />
    <Stars radius={42} depth={26} count={compact ? 220 : 560} factor={2.1} fade speed={0.12} />
    <Earth />
    {Array.from({ length: 7 }, (_, i) => {
      const radius = compact ? 2.1 + (i % 4) * 0.2 : 2.15 + i * 0.23
      const inclination = (i - 3) * 0.27
      const speed = (i % 2 ? -1 : 1) * (0.1 + (i % 4) * 0.018)
      return <OrbitingSatellite key={i} index={i} radius={radius} inclination={inclination} speed={speed} selected={active === i} onSelect={() => setActive(i)} />
    })}
    <Html position={[0, 2.2, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
      <div className="orbit-title">ORBITALSENSE <span>AI ROUTING NETWORK</span></div>
    </Html>
    <Html position={[0, -2.4, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
      <div className="orbit-status">SATELLITE {String(active + 1).padStart(2, '0')} / ROUTE ACTIVE</div>
    </Html>
    <OrbitControls enablePan={false} enableDamping dampingFactor={0.065} minDistance={7.5} maxDistance={16}
      minPolarAngle={Math.PI * 0.32} maxPolarAngle={Math.PI * 0.68} />
  </>
}

export default function OrbitWorkspace() {
  return <figure className="orbit-workspace" aria-label="Interactive 3D OrbitalSense satellite network workspace">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.45, 10.7], fov: 42 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <OrbitScene />
    </Canvas>
    <figcaption>DRAG TO EXPLORE · CLICK A SATELLITE <span>ORBITAL ROUTING / LIVE NETWORK</span></figcaption>
  </figure>
}
