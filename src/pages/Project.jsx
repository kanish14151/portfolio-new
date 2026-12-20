import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projects } from '../data'
import AgriWorkspace from '../three/AgriWorkspace'
import TouristWorkspace from '../three/TouristWorkspace'
import QuantumWorkspace from '../three/QuantumWorkspace'
import OrbitWorkspace from '../three/OrbitWorkspace'

export default function Project() {
  const { id } = useParams(), p = projects.find(x => x.id === id)
  useEffect(() => { window.scrollTo(0, 0); document.title = (p?.name || 'Project') + ' | Kanish S' }, [id])
  if (!p) return <main className="page"><h1>Project not found</h1><Link className="btn" to="/">Back home</Link></main>
  return (
    <main className="page" style={{ '--c': p.color }}>
      <Link className="btn" to="/">Back to universe</Link>
      <h1>{p.name}</h1><p className="tag">{p.tag}</p>
      {p.workspace === 'agri' && <AgriWorkspace />}
      {p.workspace === 'tourism' && <TouristWorkspace />}
      {p.workspace === 'quantum' && <QuantumWorkspace />}
      {p.workspace === 'orbit' && <OrbitWorkspace />}
      <div className="grid two">
        <article className="glass item"><h2>Overview</h2><p>{p.summary}</p></article>
        <article className="glass item"><h2>Problem</h2><p>{p.problem}</p></article>
        <article className="glass item"><h2>Solution</h2><p>{p.solution}</p></article>
        <article className="glass item"><h2>Technologies</h2><p className="pills">{p.tech.map(t => <span key={t}>{t}</span>)}</p></article>
      </div>
      <h2>Architecture</h2>
      <ol className="flow">{p.flow.map(s => <li key={s} className="glass">{s}</li>)}</ol>
      {p.shots.length > 0 && <><h2>Screenshots</h2><div className="grid two">{p.shots.map(s => <img key={s} src={s} alt={`${p.name} screenshot`} loading="lazy" />)}</div></>}
      <div className="links">{p.github && <a className="btn" href={p.github} target="_blank" rel="noreferrer">View on GitHub</a>}
        {p.demo && <a className="btn primary" href={p.demo} target="_blank" rel="noreferrer">Open live demo</a>}</div>
    </main>)
}
