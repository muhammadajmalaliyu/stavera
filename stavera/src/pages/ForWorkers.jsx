import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './ForWorkers.css'

export default function ForWorkers() {
  const { register, user } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', password: '',
    primarySkill: '', experienceYears: '', availability: '', state: '', nin: ''
  })
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const handleSubmit = async () => {
    setError('')
    if (!form.fullName || !form.email || !form.phone || !form.primarySkill) {
      setError('Please fill in all required fields (Name, Email, Phone, Skill).'); return
    }
    if (!form.password || form.password.length < 6) {
      setError('Please set a password of at least 6 characters.'); return
    }
    setLoading(true)
    const data = await register({ ...form, role: 'worker' })
    setLoading(false)
    if (data.success) { setSubmitted(true) }
    else { setError(data.message || 'Registration failed. Please try again.') }
  }

  return (
    <div className="workers-page">

      <section className="wk-hero">
        <div className="wk-hero-text">
          <div className="wk-pill">💼 For Workers</div>
          <h1>Your skills deserve<br/><span>steady income.</span></h1>
          <p>Join Stavera's verified workforce. Get background-checked, earn certifications, and connect with thousands of homes and offices across Nigeria looking for staff exactly like you.</p>
          <div className="wk-benefits">
            {[
              { icon:'💰', title:'Earn More', desc:'Verified workers earn 30–50% more than unverified ones' },
              { icon:'🎓', title:'Free Training', desc:'Access role-specific training and earn certification badges' },
              { icon:'📱', title:'Job Alerts', desc:'Get notified instantly when a matching job is posted near you' },
              { icon:'🛡️', title:'Platform Protection', desc:'Your pay is protected. We handle all payment disputes for you' },
            ].map(b => (
              <div key={b.title} className="wk-benefit">
                <span className="benefit-icon">{b.icon}</span>
                <div><strong>{b.title}</strong><p>{b.desc}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="wk-hero-form">
          {submitted || user ? (
            <div className="form-success">
              <span>✅</span>
              <h3>{user ? `Welcome, ${user.fullName?.split(' ')[0]}!` : 'Application Received!'}</h3>
              <p>Your Stavera worker account is live. We will begin your verification within 48 hours. Your first job match is on its way!</p>
              {!user && <button onClick={() => setSubmitted(false)}>Submit Another</button>}
            </div>
          ) : (
            <>
              <h3>Join Stavera Today</h3>
              <p>Free to register. Get hired faster.</p>
              {error && <div className="form-error-msg">⚠️ {error}</div>}

              <label>Full Name *</label>
              <input placeholder="Your full legal name" value={form.fullName} onChange={set('fullName')} />

              <div className="form-row-2">
                <div>
                  <label>Phone Number *</label>
                  <input placeholder="080XXXXXXXX" value={form.phone} onChange={set('phone')} />
                </div>
                <div>
                  <label>Email Address *</label>
                  <input type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} />
                </div>
              </div>

              <label>Primary Skill *</label>
              <select value={form.primarySkill} onChange={set('primarySkill')}>
                <option value="">Select your main skill...</option>
                {['Nanny / Babysitter','Cook / Chef','Housekeeper / Cleaner','Driver','Elderly Caregiver','Gardener','Office Cleaner','Office Assistant','Security Guard','Facility Maintenance'].map(s => <option key={s}>{s}</option>)}
              </select>

              <div className="form-row-2">
                <div>
                  <label>Years of Experience</label>
                  <select value={form.experienceYears} onChange={set('experienceYears')}>
                    <option value="">Select...</option>
                    <option value="0">Less than 1 year</option>
                    <option value="2">1–3 years</option>
                    <option value="4">3–5 years</option>
                    <option value="6">5+ years</option>
                  </select>
                </div>
                <div>
                  <label>Availability</label>
                  <select value={form.availability} onChange={set('availability')}>
                    <option value="">Select...</option>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="live-in">Live-in</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <label>State of Residence</label>
              <select value={form.state} onChange={set('state')}>
                <option value="">Select state...</option>
                {['Lagos','Abuja (FCT)','Ogun','Rivers','Kano','Oyo','Enugu','Kaduna','Anambra','Delta','Ondo','Edo','Other'].map(s => <option key={s}>{s}</option>)}
              </select>

              <label>NIN (National Identification Number)</label>
              <input placeholder="11-digit NIN e.g. 12345678901" maxLength={11} value={form.nin} onChange={set('nin')} />
              <div className="nin-note">🔒 Your NIN is encrypted and used only for identity verification. It will never be shared with employers.</div>

              <label>Create Password *</label>
              <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} />

              <button className="submit-btn-coral" onClick={handleSubmit} disabled={loading}>
                {loading ? '⏳ Creating your account...' : 'Create My Stavera Account →'}
              </button>
            </>
          )}
        </div>
      </section>

      {/* STEPS */}
      <section className="wk-steps">
        <div className="section-label-coral">Your Journey</div>
        <h2>From registration to your first payday</h2>
        <div className="wk-step-grid">
          {[
            { num:'01', icon:'📋', title:'Create Your Profile', desc:'List your skills, experience, availability, and preferred locations. Takes under 5 minutes.', color:'#EEF2FF' },
            { num:'02', icon:'🪪', title:'Get Verified', desc:'Submit your NIN. Our team runs a background check and validates your identity within 48 hours.', color:'#FFF0F0' },
            { num:'03', icon:'🎓', title:'Complete Training', desc:'Take our free role-specific training modules and earn certification badges that boost your profile.', color:'#FFFBEB' },
            { num:'04', icon:'💰', title:'Start Earning', desc:'Receive job match alerts, accept offers, work, and get paid securely through the Stavera platform.', color:'#F0FDF4' },
          ].map(s => (
            <div key={s.num} className="wk-step" style={{'--step-bg': s.color}}>
              <div className="wk-step-num">{s.num}</div>
              <div className="wk-step-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SALARY TABLE */}
      <section className="salary-section">
        <div className="section-label-coral">Earning Potential</div>
        <h2>What workers earn on Stavera</h2>
        <p>Verified workers consistently earn more. Here is the typical monthly salary range by role:</p>
        <div className="salary-table">
          <div className="salary-header">
            <span>Role</span><span>Entry Level</span><span>Experienced</span><span>Premium (Certified)</span>
          </div>
          {[
            ['Nanny / Babysitter','₦50,000','₦85,000','₦120,000+'],
            ['Cook / Chef','₦75,000','₦100,000','₦250,000+'],
            ['Housekeeper / Cleaner','₦50,000','₦75,000','₦100,000+'],
            ['Driver','₦75,000','₦120,000','₦250,000+'],
            ['Elderly Caregiver','₦50,000','₦80,000','₦150,000+'],
            ['Office Cleaner','₦40,000','₦70,000','₦100,000+'],
            ['Office Assistant','₦50,000','₦75,000','₦150,000+'],
            ['Security Guard','₦50,000','₦80,000','₦150,000+'],
          ].map(([role,...vals]) => (
            <div key={role} className="salary-row">
              <span className="salary-role">{role}</span>
              {vals.map((v,i) => <span key={i} className={i===2 ? 'salary-premium' : ''}>{v}</span>)}
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
