import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { profile, projects, techs } from './data'
import { About, Cards, Trophies, Founder, Timeline, Contact, Section } from './components/Sections'
import Project from './pages/Project'
gsap.registerPlugin(ScrollTrigger)
const HeroScene = lazy(() => import('./three/HeroScene'))
const Galaxy = lazy(() => import('./three/Orbs').then(m => ({ default: m.Galaxy })))
const SolarSystem = lazy(() => import('./three/Orbs').then(m => ({ default: m.SolarSystem })))

const useReduced = () => { const q = '(prefers-reduced-motion: reduce)', [r, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, []); return r }
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
const nav = [['about', 'About'], ['projects', 'Projects'], ['stack', 'Technology'], ['trophies', 'Trophies'], ['founder', 'Founder'], ['contact', 'Contact']]

function Lazy3D({ children, label }) {
  return <div className="canvas" role="img" aria-label={label}><Suspense fallback={<p className="loading">Loading 3D scene…</p>}>{children}</Suspense></div>
}
function Home({ reduced }) {
  const navigate = useNavigate(), [tech, setTech] = useState(null)
  useEffect(() => {
    const ctx = gsap.context(() => { if (!reduced) gsap.utils.toArray('.reveal').forEach(el =>
      gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } })) })
    return () => ctx.revert()
  }, [reduced])
  return (<main>
    <header className="hero" id="top"><div className="canvas bg" aria-hidden="true"><Suspense fallback={null}><HeroScene reduced={reduced} /></Suspense></div>
      <div className="hero-copy"><p className="hero-kicker">Independent mind · Applied intelligence</p><h1>{profile.name}</h1><p className="title">{profile.title}</p><p className="tagline">{profile.tagline}</p>
        <div className="links"><button className="btn primary" onClick={() => go('projects')}>Explore Projects</button>
          {profile.resume && <a className="btn" href={profile.resume} download>Download Resume</a>}</div></div>
      <figure className="hero-portrait"><img src="/kanish-portrait.jpeg" alt="Kanish S, AI/ML developer and founder" /><figcaption>THE PERSON BEHIND THE BUILDS <span>01 / 06</span></figcaption></figure>
    </header>
    <About />
    <Section id="projects" title="Project galaxy" intro="Select a planet, or use the cards below, to open a project.">
      <Lazy3D label="Interactive 3D galaxy of six projects"><Galaxy projects={projects} reduced={reduced} onSelect={p => navigate('/project/' + p.id)} /></Lazy3D>
      <Cards projects={projects} /></Section>
    <Section id="stack" title="Technology solar system" intro="Select a planet to see which projects use it.">
      <Lazy3D label="Interactive 3D solar system of technologies"><SolarSystem techs={techs} reduced={reduced} onSelect={setTech} /></Lazy3D>
      <div className="glass item tech-info" aria-live="polite">{tech ? <><h3 style={{ color: tech.color }}>{tech.name}</h3><p>Used in: {tech.used.join(', ')}</p></> : <p>No planet selected.</p>}</div></Section>
    <Trophies reduced={reduced} /><Founder /><Timeline /><Contact />
    <footer>© {new Date().getFullYear()} {profile.name}</footer></main>)
}
export default function App() {
  const reduced = useReduced(), navigate = useNavigate(), [open, setOpen] = useState(false)
  useEffect(() => {
    if (reduced) return
    const l = new Lenis(), t = time => l.raf(time * 1000)
    l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(t); l.destroy() }
  }, [reduced])
  const jump = id => { setOpen(false); if (location.hash.includes('/project')) { navigate('/'); setTimeout(() => go(id), 80) } else go(id) }
  return (<>
    <a className="skip" href="#about" onClick={e => { e.preventDefault(); jump('about') }}>Skip to content</a>
    <nav className="nav glass" aria-label="Primary"><button className="logo" onClick={() => jump('top')}>KS</button>
      <button className="burger" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>Menu</button>
      <ul className={open ? 'open' : ''}>{nav.map(([id, l]) => <li key={id}><button onClick={() => jump(id)}>{l}</button></li>)}</ul></nav>
    <Routes><Route path="/" element={<Home reduced={reduced} />} /><Route path="/project/:id" element={<Project />} /><Route path="*" element={<Home reduced={reduced} />} /></Routes>
  </>)
}
