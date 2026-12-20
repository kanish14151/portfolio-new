// ALL site content lives here. Empty values are hidden automatically (no dead links).
export const profile = {
  name: 'KANISH S',
  title: 'AI/ML DEVELOPER | AI INNOVATOR | FOUNDER',
  tagline: 'BEYOND CODE. INTO INTELLIGENCE.',
  github: '',            // e.g. 'https://github.com/yourname'
  linkedin: '',          // e.g. 'https://www.linkedin.com/in/yourname'
  email: '',             // used for the mailto fallback
  resume: '/Kanish_S_Resume.pdf', // put your PDF in /public with this name, or set '' to hide
  about: 'I build AI systems that move from idea to working product, across agriculture, healthcare, space, travel and media.',
}
export const founder = {
  company: 'SJ (Infinix AI Lumora)',
  text: 'I founded SJ (Infinix AI Lumora) to turn applied AI research into products people can use.',
}
export const achievements = [
  { id:'innovista-25', title:"Innovista '25", award:'First Prize', note:"First Prize at Innovista '25.", color:'#d7a94f' },
  { id:'ml-matrices', title:'ML Matrices', award:'First Prize', note:'First Prize at ML Matrices.', color:'#83b8ae' },
  { id:'zayathon', title:'Zayathon', award:'Special Prize', note:'Special Prize at Zayathon.', color:'#d78665' },
  { id:'kongu-project-expo', title:'Kongu Engineering College', subtitle:'Project Expo', award:'Special Prize', note:'Special Prize at the Kongu Engineering College Project Expo.', color:'#bf9acb' },
  { id:'iit-delhi-hackathon', title:'IIT Delhi Hackathon', award:'Round 1', note:'Reached Round 1 of the IIT Delhi Hackathon.', color:'#93a9cf' },
  { id:'tata-imagination', title:'Tata Imagination Challenge', award:'Round 3', note:'Reached Round 3 of the Tata Imagination Challenge.', color:'#e2b97c' },
  { id:'sih-internal', title:'SIH Internal Hackathon', award:'Rank Holder', note:'Rank holder at the SIH Internal Hackathon.', color:'#7da77e' },
  { id:'vtech-hackathon', title:'VTech Hackathon', award:'Project Showcase', note:'Built Multi-Agent Intelligent News Discovery for the event.', color:'#d1786c' },
]
export const education = [
  { when:'2024–2028', title:'B.E. AI & ML', place:'Sona College of Technology' },
]
export const certifications = [
  { title:'Digital 101', place:'NASSCOM' },
  { title:'Design Thinking — Elite', place:'NPTEL' },
  { title:'HCI — Silver', place:'NPTEL' },
  { title:'Machine Learning — Elite', place:'NPTEL' },
  { title:'Python Programming', place:'Infosys' },
  { title:'Machine Learning', place:'Infosys' },
  { title:'React', place:'HackerRank' },
]

export const projects = [
  { id:'agrisynapse', name:'AgriSynapse', tag:'AI + IoT Smart Agriculture', color:'#64836a', workspace:'agri',
    summary:'Smart agriculture that connects IoT field sensing with AI decision support.',
    problem:'Farm decisions depend on field conditions that change constantly and are hard to monitor by hand.',
    solution:'IoT devices collect field data and AI models turn it into recommendations a farmer can act on.',
    tech:['AI','IoT','Machine Learning'], flow:['Field sensors','Data pipeline','AI model','Farmer insights'], github:'', demo:'', shots:[] },
  { id:'q-shield-x', name:'Q-SHIELD X', tag:'Hybrid Quantum ML for Healthcare', color:'#a47759', workspace:'quantum',
    summary:'A hybrid quantum and classical machine learning approach for healthcare.',
    problem:'Healthcare data is complex, and classical models alone may miss useful structure.',
    solution:'Combines quantum machine learning with classical models in one hybrid pipeline.',
    tech:['Quantum ML','Machine Learning','Healthcare'], flow:['Patient data','Classical preprocessing','Quantum circuit','Prediction'], github:'', demo:'', shots:[] },
  { id:'multi-agent-news', name:'Multi-Agent Intelligent News Discovery', tag:'VTech Hackathon', color:'#bb5d3d',
    summary:'Cooperating AI agents that discover and organise news. Built for the VTech Hackathon.',
    problem:'Readers face too much news and too little time to find what matters.',
    solution:'Several specialised agents search, filter and summarise stories together.',
    tech:['Multi-Agent Systems','AI'], flow:['Source discovery','Filtering agent','Summary agent','Reader feed'], github:'', demo:'', shots:[] },
  { id:'orbitalsense-ai', name:'OrbitalSense AI', tag:'Satellite Routing', color:'#687f91', workspace:'orbit',
    summary:'AI-assisted routing for satellite networks.',
    problem:'Satellite links change as orbits move, so fixed routes quickly go stale.',
    solution:'An AI routing layer picks paths as network conditions change.',
    tech:['AI','Routing','Satellite Systems'], flow:['Network state','AI router','Selected path','Delivery'], github:'', demo:'', shots:[] },
  { id:'smart-tourist-planner', name:'Smart Tourist Planner', tag:'Gemini-powered application', color:'#c39851', workspace:'tourism',
    summary:'A trip planning app powered by Google Gemini.',
    problem:'Planning a trip means juggling many sources and preferences.',
    solution:'Gemini turns a traveller’s preferences into a day-by-day plan.',
    tech:['Gemini API','Generative AI'], flow:['Preferences','Gemini prompt','Itinerary','Traveller'], github:'', demo:'', shots:[] },
  { id:'flower-recognition', name:'Flower Recognition', tag:'ML image classification', color:'#a87378',
    summary:'A machine learning model that identifies flowers from photos.',
    problem:'Identifying a flower species by eye takes expertise.',
    solution:'An image classifier predicts the species from an uploaded photo.',
    tech:['Machine Learning','Computer Vision'], flow:['Photo','Preprocessing','Classifier','Species label'], github:'', demo:'', shots:[] },
]
// Solar system: technologies that appear in the projects above.
export const techs = ['Machine Learning','Quantum ML','IoT','Gemini API','Multi-Agent Systems','Computer Vision'].map((name,i)=>({
  name, color:['#687f91','#a47759','#64836a','#c39851','#bb5d3d','#a87378'][i],
  used: projects.filter(p=>p.tech.includes(name)).map(p=>p.name),
}))
