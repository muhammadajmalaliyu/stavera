import { useState } from 'react'
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const EMPLOYER_STEPS = [
  { num:'01', icon:'📝', title:'Post Your Staffing Need', desc:'Describe the role, location, working hours, and monthly budget. It takes under 3 minutes and is completely free.', detail:'Tell us if you need a home worker or office/corporate staff. Be as specific as you like — live-in or daily, Yoruba-speaking, female-only, or any other preference.' },
  { num:'02', icon:'🤖', title:'Smart Matching Activates', desc:'Our AI-powered system immediately scans the Stavera worker pool and surfaces the best-fit verified candidates for your request.', detail:'Matching factors include location proximity, skill match, availability window, experience level, rating history, and your stated preferences.' },
  { num:'03', icon:'👤', title:'Review Matched Profiles', desc:'Browse curated shortlisted profiles, view ratings, read reviews, check certifications, and chat directly with candidates.', detail:'Every profile shows: NIN verification status, training badges earned, past employer reviews, salary expectations, and availability calendar.' },
  { num:'04', icon:'🤝', title:'Confirm & Hire', desc:"Select your preferred candidate and confirm the hire through the platform. We formalise the placement and both parties receive confirmation.", detail:'A digital placement record is generated. Payment terms are set. The worker receives onboarding instructions for your home or office.' },
  { num:'05', icon:'💳', title:'Pay Securely', desc:'Monthly salaries and platform fees flow through Stavera. No cash-in-hand disputes. Transparent, traceable, and protected.', detail:'Workers are paid on an agreed schedule. Employers receive monthly statements. Our finance team resolves any discrepancies within 48 hours.' },
  { num:'06', icon:'⭐', title:'Rate & Review', desc:'After each month or completed engagement, rate your worker. Your review helps other employers and rewards quality workers.', detail:'Ratings are permanent on the worker\'s profile. Consistently high-rated workers earn Premium Certified status, raising their profile visibility.' },
]

const WORKER_STEPS = [
  { num:'01', icon:'📋', title:'Create Your Profile', desc:'Sign up and list your skills, years of experience, preferred work type (home or office), location, and availability.', detail:'Add multiple skills — e.g. you can be both a cleaner and a cook. More skills means more job matches coming your way.' },
  { num:'02', icon:'🪪', title:'Identity Verification', desc:'Submit your NIN (National Identification Number). Our team runs a background check and verifies your identity within 48 hours.', detail:'We check NIN validity, criminal records, and confirm references you provide. All data is encrypted and never shared with employers without your consent.' },
  { num:'03', icon:'🎓', title:'Complete Training & Earn Badges', desc:'Access free role-specific training modules — childcare standards, cooking hygiene, office etiquette, elderly care protocols.', detail:'Each completed module earns a certification badge displayed on your profile. Certified workers receive priority placement and higher pay rates.' },
  { num:'04', icon:'🔔', title:'Receive Job Alerts', desc:'When an employer posts a job that matches your skills and location, you receive an instant notification with full job details.', detail:'You can accept, decline, or request more information. You are never auto-assigned to a job without your confirmation.' },
  { num:'05', icon:'✅', title:'Interview & Confirm', desc:'Interested employers may chat with you through the platform before confirming. Once both sides agree, the placement is confirmed.', detail:'You can ask about house rules, office environment, working hours, or any other concern before accepting. Your safety and comfort matter.' },
  { num:'06', icon:'💰', title:'Work & Get Paid', desc:'Start your role and receive your salary on time, every month, directly to your bank account through the Stavera payment system.', detail:'No salary withholding. No cash dependency on the employer. If any payment issue arises, Stavera\'s support team steps in on your behalf immediately.' },
]

const FAQS = [
  { q:'How long does worker verification take?', a:'Identity verification (NIN check and background screening) takes 24–48 hours from the time of submission. You will receive an email notification when your profile is verified.' },
  { q:'Is there a fee to join Stavera as a worker?', a:'Registration is completely free. Workers pay a one-time ₦2,000 Premium Badge fee to unlock priority visibility on the platform, but this is optional.' },
  { q:'What happens if a hired worker doesn\'t work out?', a:'Stavera offers a Replacement Guarantee. If you are unsatisfied within the first 30 days of a placement, we will source and send a replacement at no extra matching cost.' },
  { q:'Can I hire staff for a short-term or one-off job?', a:'Yes. While most placements are monthly or ongoing, you can post for one-off cleaning, event catering, or temporary driving assignments. Select "Temporary" under availability when posting.' },
  { q:'How are payments protected for workers?', a:'All salary payments flow through the Stavera platform. Employers fund their monthly salary commitment upfront. Workers receive payment on the agreed date regardless of any employer delays.' },
  { q:'Can a company hire multiple staff members at once?', a:'Absolutely. Corporate clients can post multiple roles simultaneously and manage all their Stavera-placed staff through a single employer dashboard. Contact us about our Corporate plan.' },
  { q:'What types of ID are accepted for verification?', a:'The primary ID is your NIN (National Identification Number). We also accept Voter\'s Card, Driver\'s Licence, or International Passport as supporting identity documents.' },
  { q:'Can I work for multiple employers through Stavera?', a:'Yes, if you list yourself as available for Part-time or Flexible roles, you can accept placements with multiple employers simultaneously.' },
]

export default function HowItWorks() {
  const [tab, setTab] = useState('employer')
  const [openFaq, setOpenFaq] = useState(null)

  const steps = tab === 'employer' ? EMPLOYER_STEPS : WORKER_STEPS

  return (
    <div className="hiw-page">

      {/* HERO */}
      <section className="hiw-hero">
        <div className="hiw-hero-inner">
          <div className="hiw-label">How It Works</div>
          <h1>Simple. Safe. Smart.</h1>
          <p>Getting started on Stavera takes under 5 minutes — whether you need to hire verified staff or find well-paying work near you.</p>
          <div className="hiw-tabs">
            <button className={tab === 'employer' ? 'active' : ''} onClick={() => setTab('employer')}>🏢 For Employers</button>
            <button className={tab === 'worker' ? 'active' : ''} onClick={() => setTab('worker')}>💼 For Workers</button>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="hiw-steps-section">
        <div className="hiw-steps-grid">
          {steps.map((s, i) => (
            <div key={s.num} className="hiw-step-card" data-tab={tab}>
              <div className="hiw-step-top">
                <div className="hiw-step-badge" data-tab={tab}>{s.num}</div>
                <div className="hiw-step-icon">{s.icon}</div>
              </div>
              <h3>{s.title}</h3>
              <p className="hiw-step-desc">{s.desc}</p>
              <div className="hiw-step-detail">{s.detail}</div>
              {i < steps.length - 1 && <div className="hiw-connector" data-tab={tab}></div>}
            </div>
          ))}
        </div>
        <div className="hiw-cta-row">
          {tab === 'employer'
            ? <Link to="/employers" className="cta-btn-indigo">Post Your First Job →</Link>
            : <Link to="/workers" className="cta-btn-coral">Register as a Worker →</Link>
          }
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="hiw-trust">
        <div className="hiw-trust-inner">
          <h2>Why employers and workers trust Stavera</h2>
          <div className="trust-grid">
            {[
              { icon:'🔐', label:'NIN & BVN Verified', sub:'Every worker identity confirmed before listing' },
              { icon:'🎓', label:'Trained & Certified', sub:'Role-specific training and badge system' },
              { icon:'📋', label:'Reference Validated', sub:'At least 2 references checked per worker' },
              { icon:'💳', label:'Secure Payments', sub:'All salaries protected through Stavera' },
              { icon:'🛡️', label:'Replacement Guarantee', sub:'Not satisfied? We find a replacement fast' },
              { icon:'⚖️', label:'Dispute Resolution', sub:'Dedicated team mediates any conflict' },
            ].map(t => (
              <div key={t.label} className="trust-tile">
                <span className="trust-tile-icon">{t.icon}</span>
                <strong>{t.label}</strong>
                <p>{t.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="hiw-faq">
        <div className="faq-label">FAQs</div>
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {FAQS.map((f, i) => (
            <div key={i} className={`faq-item ${openFaq === i ? 'open' : ''}`}>
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span>{f.q}</span>
                <span className="faq-chevron">{openFaq === i ? '▲' : '▼'}</span>
              </button>
              {openFaq === i && <div className="faq-a">{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
