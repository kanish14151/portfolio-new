import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile, founder, achievements, education, certifications } from '../data'

export const Section = ({ id, title, intro, children }) => (
  <section id={id} className="section" aria-labelledby={id + '-t'}>
    <h2 id={id + '-t'} className="reveal">{title}</h2>{intro && <p className="intro reveal">{intro}</p>}{children}
  </section>)

export function About() {
  const r = useRef()
  const move = e => { const b = r.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5
    r.current.style.transform = `perspective(800px) rotateY(${x * 22}deg) rotateX(${-y * 22}deg)` }
  const reset = () => (r.current.style.transform = '')
  return (
    <Section id="about" title="About">
      <div className="split">
        <p className="lead reveal">{profile.about}</p>
        <div className="idwrap reveal"><div ref={r} className="idcard glass" onMouseMove={move} onMouseLeave={reset} tabIndex={0} aria-label="Identity card">
          <span className="chip">AI IDENTITY</span><h3>{profile.name}</h3><p>AI/ML Developer<br />AI Innovator<br />Founder, {founder.company}</p>
          <div className="scan" aria-hidden="true" /></div></div>
      </div>
    </Section>)
}
export function Cards({ projects }) {
  return <div className="grid">{projects.map(p => (
    <Link key={p.id} to={`/project/${p.id}`} className="pcard glass reveal" style={{ '--c': p.color }}>
      <h3>{p.name}</h3><p className="tag">{p.tag}</p><p>{p.summary}</p><span className="more">Open project details</span></Link>))}</div>
}
export function Trophies() {
  return (
    <Section id="trophies" title="Trophy room">
      <div className="split"><svg className="trophy" viewBox="0 0 100 120" role="img" aria-label="Golden trophy">
        <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#ffe9a6" /><stop offset="1" stopColor="#d9972b" /></linearGradient></defs>
        <path d="M25 10h50v30a25 25 0 0 1-50 0zM25 18H8c0 20 8 28 20 30M75 18h17c0 20-8 28-20 30" fill="url(#g)" stroke="#ffd27a" strokeWidth="3" />
        <rect x="45" y="62" width="10" height="26" fill="url(#g)" /><rect x="28" y="88" width="44" height="14" rx="3" fill="url(#g)" /></svg>
        <div className="list">{achievements.map(a => <div key={a.title} className="glass item reveal"><h3>{a.title}</h3><p>{a.note}</p></div>)}</div></div>
    </Section>)
}
export const Founder = () => (
  <Section id="founder" title={founder.company}><p className="lead reveal">{founder.text}</p></Section>)
export function Timeline() {
  const rows = [...education.map(e => ({ ...e, k: 'Education' })), ...certifications.map(e => ({ ...e, k: 'Certification' }))]
  if (!rows.length) return null
  return <Section id="timeline" title="Education and certifications"><ol className="tl">{rows.map((r, i) => (
    <li key={i} className="glass reveal"><b>{r.when}</b><h3>{r.title}</h3><p>{r.k}, {r.place}</p></li>))}</ol></Section>
}
const endpoint = import.meta.env.VITE_FORM_ENDPOINT
export function Contact() {
  const [st, setSt] = useState({ s: 'idle', m: '' })
  async function send(e) {
    e.preventDefault(); const f = e.currentTarget, d = new FormData(f)
    if (!endpoint) { if (!profile.email) return setSt({ s: 'err', m: 'Contact backend is not configured yet. Set VITE_FORM_ENDPOINT.' })
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio message from ' + d.get('name'))}&body=${encodeURIComponent(d.get('message'))}`; return }
    setSt({ s: 'busy', m: 'Sending message…' })
    try { const r = await fetch(endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      if (!r.ok) throw 0; f.reset(); setSt({ s: 'ok', m: 'Message sent. Thank you.' }) } catch { setSt({ s: 'err', m: 'Message failed to send. Try again shortly.' }) }
  }
  return (
    <Section id="contact" title="Contact" intro="Tell me what you’re building.">
      <div className="split"><form className="glass form reveal" onSubmit={send}>
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Message<textarea name="message" rows="5" required /></label>
        <button className="btn primary" disabled={st.s === 'busy'}>Send message</button>
        <p role="status" className={'status ' + st.s}>{st.m}</p></form>
        <div className="links reveal">{profile.github && <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>}
          {profile.linkedin && <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          {profile.email && <a className="btn" href={`mailto:${profile.email}`}>Email</a>}</div></div>
    </Section>)
}
