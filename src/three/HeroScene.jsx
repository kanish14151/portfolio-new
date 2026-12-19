import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import * as THREE from 'three'

function Network({ reduced }) {
  const g = useRef()
  const { pts, lines } = useMemo(() => {
    const p = [], n = 240
    for (let i = 0; i < n; i++) { const y = 1 - 2 * i / (n - 1), r = Math.sqrt(1 - y * y), t = i * 2.39996
      p.push(new THREE.Vector3(Math.cos(t) * r * 2, y * 2, Math.sin(t) * r * 2)) }
    const l = []
    p.forEach((a, i) => { for (let j = i + 1; j < n; j++) if (a.distanceTo(p[j]) < 0.6) l.push(a.x, a.y, a.z, p[j].x, p[j].y, p[j].z) })
    return { pts: new Float32Array(p.flatMap(v => v.toArray())), lines: new Float32Array(l) }
  }, [])
  useFrame((s, d) => {
    const m = THREE.MathUtils
    g.current.rotation.y = m.damp(g.current.rotation.y, (reduced ? 0 : s.clock.elapsedTime * 0.12) + s.pointer.x * 0.8, 3, d)
    g.current.rotation.x = m.damp(g.current.rotation.x, -s.pointer.y * 0.5, 3, d)
  })
  return (
    <group ref={g}>
      <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[pts, 3]} /></bufferGeometry>
        <pointsMaterial size={0.035} color="#d5b77d" sizeAttenuation transparent opacity={0.75} /></points>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[lines, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#bd8b59" transparent opacity={0.22} /></lineSegments>
      <mesh><sphereGeometry args={[1.2, 32, 32]} /><meshStandardMaterial color="#263d34" emissive="#172a23" emissiveIntensity={0.15} wireframe /></mesh>
    </group>
  )
}
const shapes = [['icosahedronGeometry', [0.28], [3.2, 1.2, -1], '#d5b77d'], ['octahedronGeometry', [0.3], [-3.4, -0.8, 0], '#bd7858'],
  ['torusGeometry', [0.25, 0.08, 12, 32], [2.6, -1.6, 1], '#91a68a'], ['dodecahedronGeometry', [0.24], [-2.6, 1.8, -1], '#ded1b0']]

export default function HeroScene({ reduced }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 50 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <ambientLight intensity={0.85} /><pointLight position={[5, 4, 5]} color="#c39851" intensity={12} /><pointLight position={[-5, -3, 3]} color="#718773" intensity={8} />
      <Stars radius={60} depth={40} count={reduced ? 300 : 900} factor={2} fade speed={reduced ? 0 : 0.25} />
      <Network reduced={reduced} />
      {shapes.map(([G, a, pos, c]) => (
        <Float key={G} speed={reduced ? 0 : 2} floatIntensity={1.5} position={pos}>
          <mesh>{G === 'icosahedronGeometry' ? <icosahedronGeometry args={a} /> : G === 'octahedronGeometry' ? <octahedronGeometry args={a} /> : G === 'torusGeometry' ? <torusGeometry args={a} /> : <dodecahedronGeometry args={a} />}
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.05} wireframe /></mesh>
        </Float>))}
    </Canvas>
  )
}
