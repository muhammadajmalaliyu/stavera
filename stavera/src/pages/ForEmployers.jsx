import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { Link } from 'react-router-dom'
import './ForEmployers.css'

const PLANS = [
  { name:'Basic', price:'Free', desc:'Browse and post at no cost', color:'#EEF2FF', btn:'indigo', features:['Post up to 2 jobs','Browse verified profiles','In-app messaging','10% platform commission'] },
  { name:'Premium', price:'₦10,000', period:'/mo', desc:'Priority access and faster matching', color:'var(--indigo)', btn:'white', featured:true, features:['Unlimited job posts','Priority worker matches','Replacement guarantee','7% commission','Dedicated support'] },
  { name:'Corporate', price:'Custom', desc:'Bulk placements for businesses', color:'#7e7b7b', btn:'yellow', features:['Unlimited placements','Account manager','SLA contracts','Staff roster management','Volume discounts'] },
]

export default function ForEmployers() {
  const { register, user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [empForm, setEmpForm] = useState({ fullName:"", phone:"", email:"", password:"", organisationName:"", state:"" })
  const setF = f => e => setEmpForm(p => ({...p, [f]: e.target.value}))

  const handleSubmit = async () => {
    setError("")
    if (!empForm.fullName || !empForm.email || !empForm.phone) { setError("Please fill in name, email and phone."); return }
    if (!empForm.password || empForm.password.length < 6) { setError("Please set a password of at least 6 characters."); return }
    setLoading(true)
    const data = await register({ ...empForm, role: "employer" })
    setLoading(false)
    if (data.success) setSubmitted(true)
    else setError(data.message || "Registration failed.")
  }
  const [submitted, setSubmitted] = useState(false)
  const [role, setRole] = useState('')
  const [location, setLocation] = useState('')
  const [budget, setBudget] = useState('')

  return (
    <div className="employers-page">

      {/* HERO */}
      <section className="emp-hero">
        <div className="emp-hero-content">
          <div className="emp-pill">🏢 For Employers</div>
          <h1>Hire verified staff<br/><span>for any space.</span></h1>
          <p>Post your staffing need and we'll match you with background-checked, trained, and certified workers within hours — for your home or office.</p>
          <div className="emp-trust-row">
            {['🔐 All Workers Verified','🎓 Platform Certified','🛡️ Replacement Guarantee','💳 Secure Payments'].map(t => (
              <span key={t} className="emp-trust-tag">{t}</span>
            ))}
          </div>
        </div>
        <div className="emp-hero-form">
          {submitted ? (
            <div className="form-success">
              <span>🎉</span>
              <h3>Request Submitted!</h3>
              <p>We'll match you with verified workers within 2 hours. Check your email for next steps.</p>
              <button onClick={() => setSubmitted(false)}>Submit Another Request</button>
            </div>
          ) : (
            <>
              <h3>Post Your Staffing Need</h3>
              <p>Free to post. No commitment.</p>
              <label>Full Name</label>
              <input placeholder="Your name" value={empForm.fullName} onChange={setF("fullName")} />
              <label>Phone Number</label>
              <input placeholder="080XXXXXXXX" value={empForm.phone} onChange={setF("phone")} />
              <label>Email Address</label>
              <input type="email" placeholder="you@company.com" value={empForm.email} onChange={setF("email")} />
              <label>Organisation / Household Name</label>
              <input placeholder="Company name or 'Private household'" value={empForm.organisationName} onChange={setF("organisationName")} />
              <label>Role Needed</label>
              <select value={role} onChange={e => setRole(e.target.value)}>
                <option value="">Select role...</option>
                {['Nanny / Babysitter','Cook / Chef','Housekeeper / Cleaner','Driver','Elderly Caregiver','Gardener','Office Cleaner','Office Assistant','Security Guard','Facility Maintenance'].map(r => <option key={r}>{r}</option>)}
              </select>
              <label>Location</label>
              <input placeholder="Lagos, Abuja, Port Harcourt..." value={location} onChange={e => setLocation(e.target.value)} />
              <label>Monthly Budget</label>
              <select value={budget} onChange={e => setBudget(e.target.value)}>
                <option value="">Select budget range...</option>
                {['₦50,000 – ₦100,000','₦100,000 – ₦150,000','₦150,000 – ₦250,000','₦250,000+'].map(b => <option key={b}>{b}</option>)}
              </select>
              <label>Additional Requirements</label>
              <textarea placeholder="e.g. Live-in preferred, must speak Yoruba, female only..." rows={3} />
              <label>Create Password *</label><input type="password" placeholder="Min. 6 characters" value={empForm.password} onChange={setF("password")} />{error && <div className="emp-form-error">⚠️ {error}</div>}<button className="submit-btn" onClick={handleSubmit} disabled={loading}>{loading ? "⏳ Creating account..." : "Create Account & Find My Match →"}</button>
            </>
          )}
        </div>
      </section>

      {/* HOW IT WORKS - EMPLOYERS */}
      <section className="emp-how">
        <div className="section-label-emp">How It Works</div>
        <h2>Hire in 4 simple steps</h2>
        <div className="emp-steps">
          {[
            { num:'01', icon:'📝', title:'Post Your Need', desc:'Tell us what type of staff you need, your location, hours, and budget. Takes under 3 minutes.' },
            { num:'02', icon:'🤖', title:'Get Matched', desc:'Our smart system surfaces verified workers that match your exact requirements within hours.' },
            { num:'03', icon:'👤', title:'Review & Choose', desc:'Browse matched profiles, ratings, certifications. Chat with candidates before deciding.' },
            { num:'04', icon:'✅', title:'Hire & Relax', desc:'Confirm the hire, pay securely through Stavera. We handle disputes and replacements if needed.' },
          ].map(s => (
            <div key={s.num} className="emp-step">
              <div className="step-num-badge">{s.num}</div>
              <div className="step-icon-big">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section className="emp-pricing">
        <div className="section-label-emp">Pricing</div>
        <h2>Fair pricing for every employer</h2>
        <div className="pricing-grid">
          {PLANS.map(p => (
            <div key={p.name} className="pricing-card" style={{'--pc-bg': p.color}} data-featured={p.featured}>
              {p.featured && <div className="featured-badge">Most Popular</div>}
              <div className="plan-name" style={{color: p.featured ? 'rgba(255,255,255,0.7)' : 'var(--gray-400)'}}>{p.name}</div>
              <div className="plan-price" style={{color: p.featured ? 'white' : 'var(--black)'}}>
                {p.price}{p.period && <span className="plan-period" style={{color: p.featured ? 'rgba(255,255,255,0.5)' : 'var(--gray-400)'}}>{p.period}</span>}
              </div>
              <div className="plan-desc" style={{color: p.featured ? 'rgba(255,255,255,0.65)' : 'var(--gray-600)'}}>{p.desc}</div>
              <ul className="plan-features">
                {p.features.map(f => (
                  <li key={f} style={{color: p.featured ? 'rgba(255,255,255,0.85)' : 'var(--black)'}}>
                    <span style={{color: p.featured ? '#6EE7B7' : 'var(--green)'}}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <button className={`plan-btn plan-btn-${p.btn}`} onClick={() => {
                <Link>
                {Payments.jsx}
                </Link>
              }}>
                {p.name === 'Corporate' ? 'Contact Us' : 'Get Started'}
              </button>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
