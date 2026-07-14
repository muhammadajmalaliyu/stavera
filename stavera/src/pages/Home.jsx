import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'

const WORKERS = [
  { name:'Fatima Abubakar', role:'Nanny / Babysitter', loc:'Lagos', rate:'₦35,000/mo', rating:4.9, reviews:47, initials:'FA', color:'#4F46E5', skills:['Childcare','First Aid','Cooking'] },
  { name:'Amaka Taiwo', role:'Cook & Housekeeper', loc:'Port Harcourt', rate:'₦28,000/mo', rating:4.7, reviews:31, initials:'AT', color:'#FF4D4D', skills:['Local Cuisine','Hygiene','Cleaning'] },
  { name:'Chukwuemeka Obi', role:'Driver & Errand', loc:'Abuja', rate:'₦45,000/mo', rating:4.8, reviews:62, initials:'CO', color:'#10B981', skills:['Licensed','Security','Errands'] },
  { name:'Hauwa Bello', role:'Elderly Caregiver', loc:'Kano', rate:'₦32,000/mo', rating:4.9, reviews:28, initials:'HB', color:'#FFD23F', skills:['Medical Aid','Patience','Hausa'] },
  { name:'Ngozi Eze', role:'Office Cleaner', loc:'Lagos', rate:'₦25,000/mo', rating:4.8, reviews:54, initials:'NE', color:'#8B5CF6', skills:['Deep Clean','Laundry','Corporate'] },
  { name:'Tunde Adeyemi', role:'Gardener & Handyman', loc:'Ibadan', rate:'₦22,000/mo', rating:4.6, reviews:19, initials:'TA', color:'#F59E0B', skills:['Garden Design','Plumbing','Tiling'] },
]

const STATS = [
  { num:'4,200+', label:'Verified Workers', icon:'✅' },
  { num:'98%', label:'Client Satisfaction', icon:'⭐' },
  { num:'34', label:'States Covered', icon:'📍' },
  { num:'1,800+', label:'Jobs Placed', icon:'🤝' },
]

const FEATURES = [
  { icon:'🔐', title:'Identity Verified', desc:'Every worker confirms their NIN, BVN and valid ID before joining. We know exactly who walks through your door.', color:'#EEF2FF' },
  { icon:'🎓', title:'Trained & Certified', desc:'Workers complete role-specific training — childcare, cooking hygiene, office etiquette — and earn badges on their profile.', color:'#FFF0F0' },
  { icon:'🤖', title:'Smart Matching', desc:'Our system matches workers to jobs based on location, skills, availability and your exact preferences automatically.', color:'#FFFBEB' },
  { icon:'⭐', title:'Ratings & Reviews', desc:'Every completed job earns a rating. Transparent reputation system that rewards the best workers and protects employers.', color:'#F0FDF4' },
  { icon:'💳', title:'Secure Payments', desc:'All salaries and fees flow through Stavera. No cash disputes, no withheld pay. Transparent for everyone.', color:'#EEF2FF' },
  { icon:'🛡️', title:'Replacement Guarantee', desc:'Not satisfied? We will find and send a replacement quickly. Our support team mediates any dispute that arises.', color:'#FFF0F0' },
]

const TICKER_ITEMS = ['✅ NIN Verified','🎓 Certified Workers','🏢 Corporate Ready','🏠 Home Trusted','🤝 4,200+ Placements','⭐ 98% Satisfaction','📍 34 States','💳 Secure Payments']

const getInitials = (name = "") =>
  name.split(" ").map(word => word[0]).join("").toUpperCase();

const getColor = (name = "") => {
  const colors = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash += name.charCodeAt(i) 
  }
  return colors[hash % colors.length]
}

const API_URL = import.meta.env.VITE_API_URL;

export default function Home() {
  const [chatMessages, setChatMessages] = useState([
    { role:'ai', text:"Hi! I'm Vera, Stavera's AI assistant 👋 I help you find the right staff — for your home or office. What are you looking for today?" }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)
  const [homeWorkers, setHomeWorkers] = useState(WORKERS)

  useEffect(() => {
    fetch(`${API_URL}/workers?limit=6`)
      .then(r => r.json())
      .then(d => { if (d.success && d.workers?.length > 0) setHomeWorkers(d.workers) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (chatMessages.length > 1) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [chatMessages])

  const sendChat = async () => {
    const msg = chatInput.trim()
    if (!msg || chatLoading) return
    setChatInput('')
    const newMessages = [...chatMessages, { role:'user', text:msg }]
    setChatMessages(newMessages)
    setChatLoading(true)
    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
      const res = await fetch(`${API}/vera/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({
            role: m.role === 'ai' ? 'assistant' : 'user',
            content: m.text
          }))
        })
      })
      const data = await res.json()
      if (data.success) {
        setChatMessages(prev => [...prev, { role:'ai', text: data.reply }])
      } else {
        setChatMessages(prev => [...prev, { role:'ai', text: "I had a small issue. Please try again!" }])
      }
    } catch {
      setChatMessages(prev => [...prev, { role:'ai', text: "Sorry, I could not connect. Please try again!" }])
    }
    setChatLoading(false)
  }

  return (
    <div className="home">

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob blob1"></div>
          <div className="hero-blob blob2"></div>
          <div className="hero-blob blob3"></div>
        </div>
        <div className="hero-content fade-up">
          <div className="hero-pill">
            <span className="pill-dot"></span>
            Nigeria's #1 Verified Workforce Platform
          </div>
          <h1>
            <span className="h1-line1">Verified staff.</span>
            <span className="h1-line2">Every space.<span className="h1-dot">.</span></span>
          </h1>
          <p className="hero-sub">
            Stavera connects background-checked, trained domestic and corporate workers with homes and offices across Nigeria. Hire with total confidence.
          </p>
          <div className="hero-btns">
            <Link to="/employers" className="cta-hire">🏢 Hire Staff Now</Link>
            <Link to="/workers" className="cta-work">💼 Find Work</Link>
          </div>
          <div className="hero-trust">
            <div className="trust-avatars">
              {WORKERS.slice(0,4).map(w => (
                <div key={w.name} className="trust-av" style={{background:w.color}}>{w.initials}</div>
              ))}
              <div className="trust-av-count">+4.2k</div>
            </div>
            <span>Verified workers ready to hire today</span>
          </div>
        </div>
        <div className="hero-visual fade-in">
          <div className="hero-card main-card">
            <div className="card-badge verified">✓ Verified</div>
            <div className="card-av" style={{background:'#4F46E5'}}>FA</div>
            <h3>Fatima Abubakar</h3>
            <p>Professional Nanny · Lagos</p>
            <div className="card-skills">
              {['Childcare','First Aid','Cooking'].map(s => <span key={s}>{s}</span>)}
            </div>
            <div className="card-footer">
              <span className="card-rate">₦35,000<small>/mo</small></span>
              <span className="card-stars">★★★★★ 4.9</span>
            </div>
          </div>
          <div className="hero-card mini-card card-right-top">
            <div className="card-av small" style={{background:'#FF4D4D'}}>CO</div>
            <div>
              <strong>Chukwuemeka O.</strong>
              <p>Driver · Abuja</p>
            </div>
            <span className="mini-badge">✓</span>
          </div>
          <div className="hero-card mini-card card-right-bot">
            <div className="card-av small" style={{background:'#10B981'}}>HB</div>
            <div>
              <strong>Hauwa Bello</strong>
              <p>Caregiver · Kano</p>
            </div>
            <span className="mini-badge">✓</span>
          </div>
          <div className="hero-card stat-card">
            <span className="stat-emoji">🎉</span>
            <strong>1,800+</strong>
            <p>Successful placements</p>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker-track">
          {[...TICKER_ITEMS,...TICKER_ITEMS].map((item,i) => (
            <span key={i} className="ticker-item">{item}</span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section className="stats-section">
        <div className="stats-grid">
          {STATS.map(s => (
            <div key={s.label} className="stat-box">
              <span className="stat-icon">{s.icon}</span>
              <span className="stat-num">{s.num}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="serve-section">
        <div className="section-label">Who We Serve</div>
        <h2 className="section-title">Staff for homes. Staff for offices.</h2>
        <p className="section-sub">Whether you're a busy household or a growing company, Stavera has verified, trained staff ready for you.</p>
        <div className="serve-grid">
          <div className="serve-card home-card">
            <div className="serve-icon">🏠</div>
            <h3>Households</h3>
            <p>Nannies, cooks, cleaners, drivers, caregivers and gardeners — background-checked and ready to work.</p>
            <ul>
              {['Nanny / Babysitter','Cook & Chef','Housekeeper / Cleaner','Driver','Elderly Caregiver','Gardener'].map(r => (
                <li key={r}><span className="check">✓</span>{r}</li>
              ))}
            </ul>
            <Link to="/employers" className="serve-btn">Find Home Staff →</Link>
          </div>
          <div className="serve-card office-card">
            <div className="serve-icon">🏢</div>
            <h3>Offices & Companies</h3>
            <p>Office cleaners, assistants, security, and facility staff — certified for professional environments.</p>
            <ul>
              {['Office Cleaner / Janitor','Receptionist / Front Desk','Security Guard','Office Assistant','Kitchen / Cafeteria Staff','Facility Maintenance'].map(r => (
                <li key={r}><span className="check">✓</span>{r}</li>
              ))}
            </ul>
            <Link to="/employers" className="serve-btn corporate">Find Office Staff →</Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <div className="section-label">Why Stavera</div>
        <h2 className="section-title">Built on trust. Designed for ease.</h2>
        <div className="features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card" style={{'--fc-bg': f.color}}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WORKERS PREVIEW */}
      <section className="preview-section">
        <div className="section-label">Browse Staff</div>
        <h2 className="section-title">Meet verified Stavera workers</h2>
        <p className="section-sub">Every profile below is background-checked, NIN verified, and platform-certified.</p>
        <div className="workers-grid">
          {homeWorkers.map(w => (
            <div key={w._id} className="worker-card">
              <div className="wc-header">
                <div className="wc-av" style={{background:getColor(w.fullName)}}>{getInitials(w.fullName)}</div>
                <div className={w.ninVerified ? 'verified-badge' : 'pending-badge'}>
                  {w.ninVerified ? '✓ Verified' : '⏳ Pending'}
                </div>
              </div>
              <h3 className="wc-name">{w.fullName}</h3>
              <p className="wc-role">{w.primarySkill} · {w.state}</p>
              <div className="wc-skills">
                {(w.skills || []).slice(0,3).map(s => <span key={s}>{s}</span>)}
              </div>
              <div className="wc-footer">
                <span className="wc-rate">{w.expectedSalary ? `₦${w.expectedSalary.toLocaleString()}/mo` : 'Negotiable'}</span>
                <span className="wc-stars">★ {w.rating || 'New'} {w.totalReviews > 0 ? `(${w.totalReviews})` : ''}</span>
              </div>
              <Link to="/browse" className="wc-btn">View Profile</Link>
            </div>
          ))}
        </div>
        <div className="preview-cta">
          <Link to="/browse" className="cta-hire">Browse All 4,200+ Workers →</Link>
        </div>
      </section>

      {/* AI CHAT */}
      <section className="chat-section">
        <div className="chat-left">
          <div className="section-label">AI Assistant</div>
          <h2 className="section-title">Meet Vera,<br/>your hiring guide</h2>
          <p className="section-sub">Not sure what type of staff you need or what to budget? Ask Vera. She speaks plain English, understands Nigerian context, and helps you hire better.</p>
          <div className="vera-features">
            {['Recommends the right staff category','Gives realistic ₦ salary ranges','Explains our verification process','Available 24/7 in English & Pidgin'].map(f => (
              <div key={f} className="vera-feat"><span>✓</span>{f}</div>
            ))}
          </div>
        </div>
        <div className="chat-right">
          <div className="chat-window">
            <div className="chat-header">
              <div className="chat-av">🤖</div>
              <div>
                <strong>Vera — Stavera AI</strong>
                <span className="online">● Online</span>
              </div>
            </div>
            <div className="chat-body">
              {chatMessages.map((m,i) => (
                <div key={i} className={`chat-msg ${m.role}`}>
                  <div className="chat-bubble">{m.text}</div>
                </div>
              ))}
              {chatLoading && (
                <div className="chat-msg ai">
                  <div className="chat-bubble typing-dots"><span/><span/><span/></div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="chat-input-row">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendChat()}
                placeholder="e.g. I need a cleaner for my office in Lagos..."
                disabled={chatLoading}
              />
              <button onClick={sendChat} disabled={chatLoading || !chatInput.trim()}>➤</button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-banner">
        <div className="cta-banner-content">
          <h2>Nigeria's spaces deserve trusted, professional hands.</h2>
          <p>Join thousands of homes and offices already hiring through Stavera.</p>
          <div className="cta-banner-btns">
            <Link to="/employers" className="cta-hire">🏢 Post a Job</Link>
            <Link to="/workers" className="cta-work">💼 Join as Worker</Link>
          </div>
        </div>
        <div className="cta-banner-deco">
          <div className="deco-circle c1"></div>
          <div className="deco-circle c2"></div>
          <div className="deco-circle c3"></div>
        </div>
      </section>

    </div>
  )
}
