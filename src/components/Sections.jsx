import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile, founder, achievements, education, certifications } from '../data'
import TrophyRoom from '../three/TrophyRoom'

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
export function Trophies({ reduced = false }) {
  const [selectedId, setSelectedId] = useState(null)
  const selected = achievements.find(a => a.id === selectedId)
  const choose = id => setSelectedId(current => current === id ? null : id)
  return <Section id="trophies" title="Medal archive" intro="A collection of hard-earned milestones, cast as individual medals. Select one to open its record.">
    <TrophyRoom items={achievements} selectedId={selectedId} onSelect={choose} reduced={reduced} />
    <div className="trophy-awards" role="group" aria-label="Achievement records">
      {achievements.map((a, i) => <button key={a.id} type="button" className={'trophy-award' + (selectedId === a.id ? ' active' : '')}
        style={{ '--award-color': a.color }} aria-pressed={selectedId === a.id} onClick={() => choose(a.id)}>
        <span className="award-index" aria-hidden="true"><i>{String(i + 1).padStart(2, '0')}</i></span>
        <span className="award-title">{a.title}{a.subtitle && <small>{a.subtitle}</small>}</span>
        <span className="award-result">{a.award}</span>
      </button>)}
    </div>
    <article className="achievement-record" aria-live="polite">
      {selected ? <>
        <span className="record-kicker">RECORD {String(achievements.indexOf(selected) + 1).padStart(2, '0')} / ACHIEVEMENT ARCHIVE</span>
        <h3>{selected.title}{selected.subtitle ? ` — ${selected.subtitle}` : ''}</h3>
        <span className="record-award" style={{ '--award-color': selected.color }}>{selected.award}</span>
        <p>{selected.note}</p>
        {selected.certificate ? <a className="btn" href={selected.certificate} target="_blank" rel="noreferrer">View certificate</a> : <small className="certificate-note">Certificate file not added.</small>}
      </> : <><span className="record-kicker">MEDAL ARCHIVE / 08 ITEMS</span><h3>Choose a medal to open its story.</h3><p>Click one in the 3D room or select an achievement record below it.</p></>}
    </article>
  </Section>
}
export const Founder = () => (
  <Section id="founder" title={founder.company}><p className="lead reveal">{founder.text}</p></Section>)
export function Timeline() {
  const rows = [...education.map(e => ({ ...e, k: 'Education' })), ...certifications.map(e => ({ ...e, k: 'Certification' }))]
  if (!rows.length) return null
  return <Section id="timeline" title="Education and certifications"><ol className="tl">{rows.map((r, i) => (
    <li key={i} className="glass reveal"><b>{r.when || r.k}</b><h3>{r.title}</h3><p>{r.place}</p></li>))}</ol></Section>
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
