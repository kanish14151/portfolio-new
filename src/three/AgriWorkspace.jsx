import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, RoundedBox, Stars, Text } from '@react-three/drei'
import * as THREE from 'three'

function Petal({ angle, index, sepal = false, detail = true }) {
  const { surface, veins } = useMemo(() => {
    const steps = 20, across = 10, positions = [], colors = [], indices = []
    const base = new THREE.Color(sepal ? '#386e45' : index % 2 ? '#d93678' : '#ea478c')
    const tip = new THREE.Color(sepal ? '#81a55b' : '#fa8eaa')
    const point = (t, u) => {
      const profile = Math.pow(Math.sin(Math.PI * t), 0.62) * (0.2 + 0.8 * t)
      const width = (sepal ? 0.16 : 0.38) * profile
      const ripple = Math.sin(t * Math.PI * 20 + index * 1.7) * (sepal ? 0.009 : 0.022) * Math.pow(Math.abs(u), 5) * Math.sin(Math.PI * t)
      const x = u * width + Math.sign(u) * ripple
      const y = t * (sepal ? 0.44 : 0.82)
      const z = 0.12 * Math.sin(Math.PI * t) * (1 - u * u) + 0.055 * u * u * Math.sin(Math.PI * t) + 0.018 * Math.sin(4 * Math.PI * t + u) * u
      return [x, y, z]
    }
    for (let iy = 0; iy <= steps; iy++) {
      const t = iy / steps
      for (let ix = 0; ix <= across; ix++) {
        const u = ix / across * 2 - 1
        positions.push(...point(t, u))
        const shade = base.clone().lerp(tip, Math.min(0.8, t * 0.42 + (1 - Math.abs(u)) * 0.28))
        colors.push(shade.r, shade.g, shade.b)
        if (iy < steps && ix < across) {
          const a = iy * (across + 1) + ix, b = a + across + 1
          indices.push(a, b, a + 1, b, b + 1, a + 1)
        }
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.setIndex(indices); geometry.computeVertexNormals()
    const detailCurves = []
    if (detail && !sepal) {
      detailCurves.push(new THREE.CatmullRomCurve3(Array.from({ length: 8 }, (_, i) => new THREE.Vector3(...point(0.08 + i * 0.12, 0)))))
      for (let t = 0.22; t < 0.82; t += 0.2) for (const side of [-1, 1]) {
        detailCurves.push(new THREE.CatmullRomCurve3([new THREE.Vector3(...point(t, 0)), new THREE.Vector3(...point(t + 0.08, side * 0.58)), new THREE.Vector3(...point(t + 0.15, side * 0.9))]))
      }
    }
    return { surface: geometry, veins: detailCurves.map((curve, i) => new THREE.TubeGeometry(curve, i ? 8 : 20, i ? 0.0028 : 0.006, 5, false)) }
  }, [angle, detail, index, sepal])
  return <group position={[Math.sin(angle) * 0.1, Math.cos(angle) * 0.1, sepal ? -0.08 : index * 0.008]} rotation={[0, 0, -angle]}>
    <mesh geometry={surface} castShadow><meshStandardMaterial vertexColors roughness={0.48} metalness={0.025} side={THREE.DoubleSide} /></mesh>
    {veins.map((geometry, i) => <mesh key={i} geometry={geometry}><meshStandardMaterial color={i ? '#f49ab1' : '#ffc0ca'} roughness={0.56} /></mesh>)}
  </group>
}

function FlowerBloom({ scale = 1, detail = true }) {
  return <group scale={scale}>
    {Array.from({ length: 5 }, (_, i) => <Petal key={`sepal-${i}`} angle={i * Math.PI * 2 / 5} index={i} sepal />)}
    {Array.from({ length: 5 }, (_, i) => <Petal key={`petal-${i}`} angle={i * Math.PI * 2 / 5 + 0.18} index={i} detail={detail} />)}
    <mesh position={[0, 0, 0.12]} scale={[0.17, 0.16, 0.11]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#8e274e" roughness={0.55} /></mesh>
    <group position={[0, 0.015, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.025, 0.04, 0.48, 10]} /><meshStandardMaterial color="#efbd48" roughness={0.5} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI * 2 / 8, radius = i < 4 ? 0.055 : 0.085
        return <mesh key={i} position={[Math.cos(a) * radius, 0.48 + Math.sin(a) * radius, 0]}>
          <sphereGeometry args={[i < 4 ? 0.034 : 0.043, 10, 10]} /><meshStandardMaterial color={i < 4 ? '#f1c34f' : '#f7d66d'} emissive="#a65b19" emissiveIntensity={0.14} />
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
    <RoundedBox args={[1.2, 2.27, 0.17]} radius={0.13} smoothness={8} castShadow>
      <meshStandardMaterial color="#151b1d" metalness={0.82} roughness={0.24} />
    </RoundedBox>
    <RoundedBox position={[0, 0, 0.087]} args={[1.08, 2.12, 0.025]} radius={0.105} smoothness={8}>
      <meshStandardMaterial color="#05090a" roughness={0.2} metalness={0.18} />
    </RoundedBox>
    <mesh position={[0, 0, 0.104]}><planeGeometry args={[1.01, 2.04]} /><meshStandardMaterial color="#13231f" roughness={0.3} metalness={0.04} /></mesh>
    <Text position={[0, 0.87, 0.125]} fontSize={0.074} color="#e4eee5" anchorX="center" anchorY="middle" letterSpacing={0.04}>FIELD SCAN</Text>
    <mesh position={[0, 0.76, 0.124]}><boxGeometry args={[0.74, 0.012, 0.01]} /><meshBasicMaterial color="#6bb6a4" /></mesh>
    <mesh position={[0, 0.3, 0.12]}><boxGeometry args={[0.82, 0.83, 0.012]} /><meshBasicMaterial color="#1f362e" /></mesh>
    <group position={[0, 0.29, 0.17]}><FlowerBloom scale={0.37} detail={false} /></group>
    {[[-0.39, 0.68, 0.18, 0.014], [-0.39, -0.08, 0.18, 0.014], [-0.39, 0.3, 0.014, 0.2], [0.39, 0.3, 0.014, 0.2], [0.39, 0.68, 0.18, 0.014], [0.39, -0.08, 0.18, 0.014], [0, 0.68, 0.18, 0.014]].map(([x, y, w, h], i) =>
      <mesh key={i} position={[x, y, 0.13]}><boxGeometry args={[w, h, 0.01]} /><meshBasicMaterial color="#b4c68c" /></mesh>)}
    <Text position={[0, -0.22, 0.13]} fontSize={0.059} color="#f2edf0" anchorX="center" anchorY="middle">HIBISCUS  ·  98%</Text>
    <Text position={[-0.28, -0.37, 0.13]} fontSize={0.043} color="#77ccb8" anchorX="left" anchorY="middle">CONFIDENCE</Text>
    {[0, 1, 2, 3, 4, 5].map(i => <mesh key={i} position={[-0.31 + i * 0.12, -0.59 + (i % 3) * 0.05, 0.13]}>
      <boxGeometry args={[0.055, 0.12 + (i % 3) * 0.07, 0.015]} /><meshBasicMaterial color={i === 4 ? '#d96b9c' : '#4baf9f'} />
    </mesh>)}
    <Text position={[0, -0.77, 0.13]} fontSize={0.042} color="#bbc6b8" anchorX="center" anchorY="middle">SOIL   WATER   LIGHT</Text>
    <mesh position={[0, -1.02, 0.115]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.02, 32]} /><meshStandardMaterial color="#d4d9d1" metalness={0.25} roughness={0.32} /></mesh>
    <mesh position={[0, 1.08, 0.09]}><boxGeometry args={[0.27, 0.035, 0.025]} /><meshStandardMaterial color="#05090b" roughness={0.26} /></mesh>
    <mesh position={[0.61, 0.43, 0]}><boxGeometry args={[0.055, 0.32, 0.06]} /><meshStandardMaterial color="#586164" metalness={0.82} roughness={0.26} /></mesh>
    <mesh position={[-0.61, 0.63, 0]}><boxGeometry args={[0.055, 0.22, 0.06]} /><meshStandardMaterial color="#586164" metalness={0.82} roughness={0.26} /></mesh>
    <mesh position={[-0.61, 0.31, 0]}><boxGeometry args={[0.055, 0.35, 0.06]} /><meshStandardMaterial color="#586164" metalness={0.82} roughness={0.26} /></mesh>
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
