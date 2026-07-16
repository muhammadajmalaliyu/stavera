import { useState } from 'react'
import './Payments.css'

const PLANS = [
  {
    id: 'basic',
    name: 'Basic Employer',
    price: 0,
    period: 'Free forever',
    color: '#EEF2FF',
    accent: '#4F46E5',
    icon: '🏠',
    desc: 'Perfect for households getting started',
    features: [
      'Post up to 2 job listings',
      'Browse all verified profiles',
      'In-app messaging',
      '10% platform commission per placement',
      'Standard matching speed',
    ],
    cta: 'Get Started Free',
    paystackAmount: 0,
  },
  {
    id: 'premium',
    name: 'Premium Employer',
    price: 10000,
    period: 'per month',
    color: '#4F46E5',
    accent: '#FFD23F',
    icon: '⭐',
    desc: 'Best for active households & growing teams',
    featured: true,
    features: [
      'Unlimited job listings',
      'Priority worker matches (within 2hrs)',
      'Replacement guarantee',
      'Reduced 7% commission per placement',
      'Dedicated support agent',
      'Advanced filters & search',
    ],
    cta: 'Start Premium',
    paystackAmount: 1000000, // kobo
  },
  {
    id: 'corporate',
    name: 'Corporate Plan',
    price: 40000,
    period: 'per month',
    color: '#bdbaba',
    accent: '#FFD23F',
    icon: '🏢',
    desc: 'For companies with ongoing staffing needs',
    features: [
      'Unlimited placements across all branches',
      'Dedicated account manager',
      'SLA-backed response time (1hr)',
      'Staff roster & shift management',
      '5% commission on placements',
      'Volume discounts on bulk hiring',
      'Monthly staffing reports',
    ],
    cta: 'Get Corporate',
    paystackAmount: 4000000,
  },
]

const WORKER_BADGE = {
  name: 'Worker Premium Badge',
  price: 5000,
  paystackAmount: 500000,
  icon: '🎓',
  color: '#FF4D4D',
  perks: [
    'Priority placement in search results',
    'Verified badge on your profile',
    'Access to premium job listings first',
    'Higher employer trust score',
    '1 free training module upgrade',
  ],
}

// Transaction history moved to Employer Dashboard

export default function Payments() {
  const [userType, setUserType] = useState('employer')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [paying, setPaying] = useState(false)
  const [paySuccess, setPaySuccess] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [formError, setFormError] = useState('')

  const loadPaystackScript = () => new Promise((resolve) => {
    if (typeof window.PaystackPop !== 'undefined') { resolve(true); return }
    const existing = document.getElementById('paystack-js')
    if (existing) { existing.onload = () => resolve(true); return }
    const script = document.createElement('script')
    script.id = 'paystack-js'
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  const handlePaystack = async (plan) => {
    if (!form.name || !form.email) {
      setFormError('Please enter your name and email address in the form above before paying.')
      window.scrollTo({ top: 400, behavior: 'smooth' })
      return
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setFormError('Please enter a valid email address.')
      window.scrollTo({ top: 400, behavior: 'smooth' })
      return
    }
    setFormError('')
    setSelectedPlan(plan)
    setPaying(true)

    const loaded = await loadPaystackScript()
    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY

    if (!loaded || typeof window.PaystackPop === 'undefined' || !publicKey || publicKey.includes('xxxxx')) {
      // No key yet — simulate payment for development
      setTimeout(() => { setPaying(false); setPaySuccess(plan) }, 1200)
      return
    }

    try {
      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: form.email,
        amount: plan.paystackAmount,
        currency: 'NGN',
        ref: `STAVERA-${Date.now()}`,
        metadata: {
          custom_fields: [
            { display_name: 'Plan', variable_name: 'plan', value: plan.name },
            { display_name: 'Customer Name', variable_name: 'name', value: form.name },
            { display_name: 'Phone', variable_name: 'phone', value: form.phone },
          ],
        },
        callback: (response) => {
          console.log('Stavera payment ref:', response.reference)
          setPaying(false)
          setPaySuccess(plan)
        },
        onClose: () => {
          setPaying(false)
          setSelectedPlan(null)
        },
      })
      handler.openIframe()
    } catch (err) {
      console.error('Paystack error:', err)
      setPaying(false)
      setFormError('Payment could not open. Please try again.')
    }
  }

  if (paySuccess) return (
    <div className="pay-success-screen">
      <div className="pay-success-card">
        <div className="pay-success-icon">🎉</div>
        <h2>Payment Successful!</h2>
        <p className="pay-success-plan">{paySuccess.name}</p>
        <p className="pay-success-msg">
          Your Stavera account has been upgraded. A receipt has been sent to <strong>{form.email}</strong>.
          Your new features are now active.
        </p>
        <div className="pay-success-details">
          <div><span>Plan</span><strong>{paySuccess.name}</strong></div>
          <div><span>Amount</span><strong>₦{paySuccess.price.toLocaleString()}</strong></div>
          <div><span>Status</span><strong className="status-success">✓ Confirmed</strong></div>
          <div><span>Reference</span><strong>STAVERA-{Date.now()}</strong></div>
        </div>
        <button className="pay-back-btn" onClick={() => { setPaySuccess(null); setSelectedPlan(null) }}>
          Back to Payments
        </button>
      </div>
    </div>
  )

  return (
    <div className="payments-page">

      {/* HERO */}
      <section className="pay-hero">
        <div className="pay-hero-content">
          <div className="pay-hero-label">💳 Payments & Plans</div>
          <h1>Simple, transparent pricing</h1>
          <p>All payments are processed securely through Paystack — Nigeria's most trusted payment gateway. No hidden fees, ever.</p>

          {/* TYPE TOGGLE */}
          <div className="pay-type-toggle">
            <button className={userType === 'employer' ? 'active' : ''} onClick={() => setUserType('employer')}>
              🏢 I'm an Employer
            </button>
            <button className={userType === 'worker' ? 'active' : ''} onClick={() => setUserType('worker')}>
              💼 I'm a Worker
            </button>
          </div>
        </div>

        {/* PAYSTACK BADGE */}
        <div className="paystack-trust">
          <div className="paystack-badge">
            <span className="paystack-logo">🔒</span>
            <div>
              <strong>Secured by Paystack</strong>
              <p>256-bit SSL encryption · PCI DSS compliant · Instant NGN payments</p>
            </div>
          </div>
          <div className="pay-methods">
            {['💳 Debit Card', '🏦 Bank Transfer', '📱 USSD', '💰 Bank Account'].map(m => (
              <span key={m} className="pay-method-tag">{m}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="pay-form-section">
        <div className="pay-form-inner">
          <h3>Your Details</h3>
          <p>Required before payment — your receipt will be sent here.</p>
          <div className="pay-form-row">
            <div className="pay-field">
              <label>Full Name *</label>
              <input
                placeholder="Your full name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="pay-field">
              <label>Email Address *</label>
              <input
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="pay-field">
              <label>Phone (optional)</label>
              <input
                placeholder="080XXXXXXXX"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              />
            </div>
          </div>
          {formError && <div className="form-error">⚠️ {formError}</div>}
        </div>
      </section>

      {/* EMPLOYER PLANS */}
      {userType === 'employer' && (
        <section className="pay-plans-section">
          <h2 className="plans-title">Choose your employer plan</h2>
          <div className="plans-grid">
            {PLANS.map(plan => (
              <div
                key={plan.id}
                className={`plan-card ${plan.featured ? 'featured' : ''}`}
                style={{ '--pc': plan.color, '--pa': plan.accent }}
              >
                {plan.featured && <div className="plan-featured-badge">⭐ Most Popular</div>}
                <div className="plan-icon">{plan.icon}</div>
                <div className="plan-name" style={{ color: plan.featured ? 'rgba(255,255,255,0.7)' : 'var(--gray-400)' }}>
                  {plan.name}
                </div>
                <div className="plan-price" style={{ color: plan.featured ? 'white' : 'var(--black)' }}>
                  {plan.price === 0 ? 'Free' : `₦${plan.price.toLocaleString()}`}
                  {plan.price > 0 && (
                    <span className="plan-period" style={{ color: plan.featured ? 'rgba(255,255,255,0.5)' : 'var(--gray-400)' }}>
                      /{plan.period.replace('per ','')}
                    </span>
                  )}
                </div>
                <div className="plan-desc" style={{ color: plan.featured ? 'rgba(255,255,255,0.65)' : 'var(--gray-600)' }}>
                  {plan.desc}
                </div>
                <ul className="plan-features-list">
                  {plan.features.map(f => (
                    <li key={f} style={{ color: plan.featured ? 'rgba(255,255,255,0.85)' : 'var(--black)' }}>
                      <span style={{ color: plan.featured ? '#6EE7B7' : 'var(--green)' }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`plan-pay-btn ${plan.featured ? 'btn-yellow' : 'btn-indigo'}`}
                  onClick={() => plan.price === 0 ? setPaySuccess({ ...plan, name: plan.name + ' (Free)' }) : handlePaystack(plan)}
                  disabled={paying && selectedPlan?.id === plan.id}
                >
                  {paying && selectedPlan?.id === plan.id ? '⏳ Opening payment...' : plan.cta}
                </button>
              </div>
            ))}
          </div>

          {/* COMPARISON NOTE */}
          <div className="plan-note">
            <span>💡</span>
            <p>All plans include access to Stavera's verified worker database, in-app messaging, and our replacement guarantee policy. Corporate clients receive a dedicated account manager and custom SLA agreements.</p>
          </div>
        </section>
      )}

      {/* WORKER BADGE */}
      {userType === 'worker' && (
        <section className="pay-plans-section">
          <h2 className="plans-title">Unlock your Premium Worker Badge</h2>
          <div className="worker-badge-layout">
            <div className="worker-badge-card">
              <div className="wb-icon">{WORKER_BADGE.icon}</div>
              <h3>{WORKER_BADGE.name}</h3>
              <div className="wb-price">
                ₦{WORKER_BADGE.price.toLocaleString()}
                <span>one-time payment</span>
              </div>
              <p className="wb-desc">Stand out from thousands of workers. Employers filter for Premium workers first — your profile gets seen more, gets hired faster.</p>
              <ul className="wb-perks">
                {WORKER_BADGE.perks.map(p => (
                  <li key={p}><span>✓</span>{p}</li>
                ))}
              </ul>
              <button
                className="wb-pay-btn"
                onClick={() => handlePaystack(WORKER_BADGE)}
                disabled={paying}
              >
                {paying ? '⏳ Opening payment...' : `Pay ₦${WORKER_BADGE.price.toLocaleString()} — Get Badged`}
              </button>
              <p className="wb-note">🔒 Secure payment via Paystack · One-time · No renewals</p>
            </div>
            <div className="worker-badge-preview">
              <h4>How your profile looks before & after</h4>
              <div className="profile-compare">
                <div className="profile-mock before">
                  <div className="pm-av" style={{ background: '#4F46E5' }}>FA</div>
                  <div className="pm-info">
                    <strong>Fatima Abubakar</strong>
                    <span>Nanny · Lagos</span>
                  </div>
                  <span className="pm-label before-label">Basic</span>
                </div>
                <div className="compare-arrow">→</div>
                <div className="profile-mock after">
                  <div className="pm-av premium" style={{ background: '#4F46E5' }}>FA</div>
                  <div className="pm-info">
                    <strong>Fatima Abubakar</strong>
                    <span>Nanny · Lagos</span>
                    <span className="premium-tag">🎓 Premium Certified</span>
                  </div>
                  <span className="pm-label after-label">⭐ TOP RESULT</span>
                </div>
              </div>
              <div className="wb-stats">
                {[['3x', 'More profile views'], ['2x', 'Faster placements'], ['30%', 'Higher salary offers']].map(([num, label]) => (
                  <div key={label} className="wb-stat">
                    <strong>{num}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TRANSACTION HISTORY - now in Employer Dashboard */}
      <section className="pay-history-section">
        <h2>Transaction History</h2>
        <p>Your payment history is available in your <a href="/employer-dashboard" style={{color:'var(--indigo)',fontWeight:700}}>Employer Dashboard</a> after logging in.</p>
      </section>

      {/* FAQ */}
      <section className="pay-faq">
        <h2>Payment FAQs</h2>
        <div className="pay-faq-grid">
          {[
            { q: 'What payment methods are accepted?', a: 'We accept all Nigerian debit cards (Verve, Mastercard, Visa), bank transfers, USSD, and direct bank account debits — all via Paystack.' },
            { q: 'Is my card information safe?', a: 'Yes. Stavera never stores your card details. All payment data is handled by Paystack which is PCI DSS Level 1 compliant and uses 256-bit SSL encryption.' },
            { q: 'Can I cancel my Premium subscription?', a: 'Yes, at any time. Go to Settings > Billing and click Cancel Subscription. Your Premium features remain active until the end of the current billing period.' },
            { q: 'Do you offer refunds?', a: 'Yes, for genuine billing errors or platform faults. Contact billing@stavera.ng within 7 days of payment with your transaction reference.' },
          ].map(faq => (
            <div key={faq.q} className="pay-faq-item">
              <strong>{faq.q}</strong>
              <p>{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
