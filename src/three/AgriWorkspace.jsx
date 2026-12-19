import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

function FlowerBloom({ scale = 1 }) {
  return <group scale={scale}>
    {Array.from({ length: 6 }, (_, i) => {
      const a = i * Math.PI / 3
      return <mesh key={i} position={[Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0]} rotation={[0, 0, -a]} scale={[0.28, 0.51, 0.12]}>
        <sphereGeometry args={[1, 24, 20]} />
        <meshStandardMaterial color={i % 2 ? '#df3478' : '#f04b91'} roughness={0.43} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
    })}
    <mesh position={[0, 0, 0.1]} scale={[0.21, 0.2, 0.15]}>
      <sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#bb365d" roughness={0.5} />
    </mesh>
    <group position={[0.02, 0.02, 0.2]}>
      <mesh position={[0, 0.28, 0]} rotation={[0, 0, -0.16]}><cylinderGeometry args={[0.024, 0.038, 0.58, 8]} /><meshStandardMaterial color="#efc54d" /></mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const a = i * Math.PI * 2 / 7
        return <mesh key={i} position={[Math.cos(a) * 0.08, 0.49 + Math.sin(a) * 0.08, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} /><meshStandardMaterial color="#ffd86c" emissive="#b87b22" emissiveIntensity={0.2} />
        </mesh>
      })}
    </group>
  </group>
}

function Leaf({ position, rotation = 0, color = '#548c5c', scale = 1 }) {
  const { surface, veins } = useMemo(() => {
    const lengthSteps = 24, widthSteps = 12, positions = [], colors = [], indices = []
    const base = new THREE.Color(color), center = base.clone().lerp(new THREE.Color('#b7c987'), 0.34), edge = base.clone().multiplyScalar(0.72)
    const point = (t, u) => {
      const fullness = Math.pow(Math.sin(Math.PI * t), 0.72) * (0.8 + 0.35 * (1 - t))
      const serration = Math.sin(t * Math.PI * 30) * 0.012 * Math.pow(Math.abs(u), 5) * Math.sin(Math.PI * t)
      const half = 0.25 * fullness
      return [u * (half + serration), (t - 0.5) * 1.08, 0.11 * Math.sin(Math.PI * t) * (1 - u * u) + 0.018 * Math.sin(5 * Math.PI * t + u) * u]
    }
    for (let iy = 0; iy <= lengthSteps; iy++) {
      const t = iy / lengthSteps
      for (let ix = 0; ix <= widthSteps; ix++) {
        const u = ix / widthSteps * 2 - 1, [x, y, z] = point(t, u)
        positions.push(x, y, z)
        const shade = center.clone().lerp(edge, Math.pow(Math.abs(u), 1.6) * 0.8)
        colors.push(shade.r, shade.g, shade.b)
        if (iy < lengthSteps && ix < widthSteps) {
          const a = iy * (widthSteps + 1) + ix, b = a + widthSteps + 1
          indices.push(a, b, a + 1, b, b + 1, a + 1)
        }
      }
    }
    const mesh = new THREE.BufferGeometry()
    mesh.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    mesh.setIndex(indices); mesh.computeVertexNormals()
    const ribCurves = []
    const centerPoints = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(...point(0.04 + i * 0.115, 0)))
    ribCurves.push(new THREE.CatmullRomCurve3(centerPoints))
    for (let t = 0.2; t < 0.9; t += 0.14) {
      for (const side of [-1, 1]) {
        ribCurves.push(new THREE.CatmullRomCurve3([
          new THREE.Vector3(...point(t, 0)),
          new THREE.Vector3(...point(t + 0.055, side * 0.56)),
          new THREE.Vector3(...point(t + 0.1, side * 0.94)),
        ]))
      }
    }
    return { surface: mesh, veins: ribCurves.map((curve, i) => new THREE.TubeGeometry(curve, i ? 8 : 24, i ? 0.0032 : 0.008, 5, false)) }
  }, [color])
  return <group position={position} rotation={[0.15, 0.25, rotation]} scale={scale}>
    <mesh geometry={surface} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.72} side={THREE.DoubleSide} /></mesh>
    {veins.map((geometry, i) => <mesh key={i} geometry={geometry}><meshStandardMaterial color={i ? '#aac67c' : '#d4dda0'} roughness={0.68} /></mesh>)}
  </group>
}

function NetworkGlobe() {
  const globe = useRef()
  const points = useMemo(() => {
    const coords = []
    for (let i = 0; i < 55; i++) {
      const y = 1 - (i / 54) * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5))
      coords.push(Math.cos(a) * r * 1.25, y * 1.25, Math.sin(a) * r * 1.25)
    }
    return new Float32Array(coords)
  }, [])
  useFrame((_, d) => { if (globe.current) globe.current.rotation.y += d * 0.12 })
  return <group ref={globe}>
    <mesh><icosahedronGeometry args={[1.24, 2]} /><meshBasicMaterial color="#61d8cf" wireframe transparent opacity={0.34} /></mesh>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
      <pointsMaterial color="#8cf2e1" size={0.055} sizeAttenuation transparent opacity={0.92} /></points>
    <mesh><sphereGeometry args={[1.18, 28, 24]} /><meshBasicMaterial color="#188e89" transparent opacity={0.07} /></mesh>
  </group>
}

function Phone() {
  return <group position={[-2.08, -0.23, 0.62]} rotation={[0.06, 0.13, -0.12]}>
    <mesh><boxGeometry args={[1.18, 2.22, 0.16]} /><meshStandardMaterial color="#11181a" metalness={0.6} roughness={0.27} /></mesh>
    <mesh position={[0, 0, 0.09]}><boxGeometry args={[1.06, 2.08, 0.025]} /><meshStandardMaterial color="#152322" roughness={0.25} /></mesh>
    <mesh position={[0, 0.68, 0.111]}><planeGeometry args={[0.72, 0.78]} /><meshBasicMaterial color="#253d31" /></mesh>
    <group position={[0, 0.67, 0.14]}><FlowerBloom scale={0.38} /></group>
    <mesh position={[0, -0.25, 0.12]}><boxGeometry args={[0.68, 0.018, 0.012]} /><meshBasicMaterial color="#58bba5" /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[-0.28 + i * 0.13, -0.53 + (i % 2) * 0.05, 0.12]}>
      <boxGeometry args={[0.055, 0.16 + (i % 2) * 0.1, 0.018]} /><meshBasicMaterial color={i === 3 ? '#d65a91' : '#45b8a6'} />
    </mesh>)}
    <mesh position={[0, -0.88, 0.13]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.025, 24]} /><meshBasicMaterial color="#e8dfc9" /></mesh>
    <mesh position={[0, 1.04, 0.105]}><boxGeometry args={[0.25, 0.035, 0.02]} /><meshBasicMaterial color="#070b0c" /></mesh>
  </group>
}

function Plant() {
  const branches = [
    [-0.35, 0.15], [0.34, 0.48], [-0.3, 0.82], [0.28, 1.12], [0.02, 1.55],
  ]
  return <group position={[2.18, -0.68, 0.12]}>
    <mesh position={[0, 0.58, 0]} rotation={[0, 0, -0.08]} castShadow><cylinderGeometry args={[0.035, 0.065, 2.1, 12]} /><meshStandardMaterial color="#547d4e" roughness={0.8} /></mesh>
    {branches.map(([x, y], i) => {
      const dx = x, dy = -0.14, length = Math.hypot(dx, dy)
      return <mesh key={i} position={[x / 2, y - 0.47, 0.035]} rotation={[0, 0, Math.atan2(dx, dy)]} castShadow>
        <cylinderGeometry args={[0.012, 0.02, length, 8]} /><meshStandardMaterial color="#688d55" roughness={0.78} />
      </mesh>
    })}
    <Leaf position={[-0.35, 0.15, 0.04]} rotation={-0.88} color="#3f8054" scale={1.13} />
    <Leaf position={[0.34, 0.48, 0.04]} rotation={0.78} color="#669956" scale={1.2} />
    <Leaf position={[-0.3, 0.82, 0.05]} rotation={-0.7} color="#4b8f57" scale={1.05} />
    <Leaf position={[0.28, 1.12, 0.06]} rotation={0.72} color="#77a55e" scale={1.12} />
    <Leaf position={[0.02, 1.55, 0.04]} rotation={0.12} color="#4b8050" scale={0.92} />
  </group>
}

function Sensor({ radius, speed, phase, color, title, position = [0, 0, 0] }) {
  const orbit = useRef()
  useFrame((_, d) => { if (orbit.current) orbit.current.rotation.z += d * speed })
  return <group position={position} ref={orbit} rotation={[0, 0, phase]}>
    <mesh position={[radius, 0, 0]}>
      <icosahedronGeometry args={[0.09, 1]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.35} />
    </mesh>
    <mesh rotation={[0, 0, 0]}><torusGeometry args={[radius, 0.006, 4, 96]} /><meshBasicMaterial color={color} transparent opacity={0.4} /></mesh>
    <Html position={[radius, 0.2, 0]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
      <span className="workspace-label">{title}</span>
    </Html>
  </group>
}

function Hud({ position, title, value, color = '#8be8da' }) {
  return <Html position={position} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
    <div className="workspace-hud" style={{ '--hud-color': color }}><span>{title}</span><strong>{value}</strong></div>
  </Html>
}

function Scene() {
  const { size, camera } = useThree()
  const compact = size.width < 680
  const rig = useRef()
  useEffect(() => { camera.position.set(0, 0.38, compact ? 12.3 : 9.1); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix() }, [camera, compact])
  useFrame((state, d) => {
    if (!rig.current) return
    rig.current.rotation.y += d * 0.018
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, state.pointer.y * -0.045, 3, d)
  })
  return <>
    <color attach="background" args={['#14231f']} />
    <ambientLight intensity={1.05} />
    <pointLight position={[0, 4, 6]} color="#f1d8a2" intensity={42} castShadow />
    <pointLight position={[-3, 1, 3]} color="#df508d" intensity={13} />
    <pointLight position={[3, 1, -2]} color="#42c9b8" intensity={20} />
    <Stars radius={36} depth={18} count={compact ? 150 : 320} factor={1.8} fade speed={0.1} />
    <group ref={rig} scale={compact ? 0.88 : 1}>
      <mesh position={[0, -1.42, 0]} receiveShadow>
        <cylinderGeometry args={[2.85, 3.05, 0.12, 72]} /><meshStandardMaterial color="#243b33" metalness={0.62} roughness={0.42} />
      </mesh>
      {[2.1, 2.45, 2.75].map((r, i) => <mesh key={r} position={[0, -1.34 + i * 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r, 0.012, 5, 96]} /><meshBasicMaterial color={i === 1 ? '#bd7858' : '#57b9a5'} transparent opacity={0.64} />
      </mesh>)}
      <Phone />
      <NetworkGlobe />
      <group position={[0.62, 0.34, 1.35]}><FlowerBloom scale={0.82} /></group>
      <mesh position={[0.62, -0.7, 1.16]} rotation={[0, 0, -0.12]}><cylinderGeometry args={[0.035, 0.065, 1.55, 10]} /><meshStandardMaterial color="#527d50" /></mesh>
      <Leaf position={[0.28, -0.48, 1.2]} rotation={-0.9} color="#4d945d" />
      <Leaf position={[0.95, -0.72, 1.16]} rotation={0.86} color="#79a958" />
      <Plant />
      <Sensor position={[0.5, 0.3, 0.2]} radius={1.52} speed={0.24} phase={0.6} color="#ed68b5" title="VISION AI" />
      <Sensor position={[0.5, 0.3, 0.2]} radius={1.78} speed={-0.15} phase={2.3} color="#58d8cf" title="FIELD DATA" />
      <Hud position={[-1.6, 2.25, 0.2]} title="SPECIES MATCH" value="HIBISCUS · 98%" color="#f47bb5" />
      <Hud position={[2.25, 2.0, 0.2]} title="LIVE SENSOR" value="SOIL + CLIMATE" color="#8be8da" />
      <Hud position={[2.8, -1.1, 0.2]} title="FIELD STATUS" value="HEALTHY" color="#c6d98c" />
    </group>
    <OrbitControls enablePan={false} enableDamping dampingFactor={0.07} minDistance={7} maxDistance={12}
      minPolarAngle={Math.PI * 0.34} maxPolarAngle={Math.PI * 0.66} />
  </>
}

export default function AgriWorkspace() {
  return <figure className="project-workspace" aria-label="Interactive 3D AgriSynapse field analysis workspace">
    <Canvas dpr={[1, 1.5]} shadows camera={{ position: [0, 0.38, 9.1], fov: 44 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <Scene />
    </Canvas>
    <figcaption>DRAG TO EXPLORE <span>3D FIELD ANALYSIS / LIVE MODEL</span></figcaption>
  </figure>
}
