import { Link } from 'react-router-dom'
import './StaticPages.css'

export function AboutPage() {
  return (
    <div className="static-page">
      <div className="static-hero indigo-hero">
        <h1>About Stavera</h1>
        <p>STaff VERified Always — Nigeria's trusted platform for domestic and corporate workforce.</p>
      </div>
      <div className="static-content">
        <section>
          <h2>Our Story</h2>
          <p>Stavera was founded with a single mission: to bring trust, structure, and dignity to the domestic and corporate workforce industry in Nigeria. We saw thousands of skilled domestic workers struggling to find stable employment, while households and businesses desperately needed reliable help but had no safe, structured way to find it.</p>
          <p>We built Stavera to bridge that gap — a platform where every worker is verified, every hire is protected, and every home and office gets the professional help it deserves.</p>
        </section>
        <section>
          <h2>Our Mission</h2>
          <p>To become the leading trusted platform for domestic and corporate workforce services across Africa — setting the standard for professionalism, safety, and accessibility in home and office services.</p>
        </section>
        <section>
          <h2>What We Do</h2>
          <div className="static-grid">
            {[
              { icon:'🔐', title:'Verify Every Worker', desc:'Every worker on Stavera is NIN-verified, background-checked, and reference-validated before they can be hired.' },
              { icon:'🎓', title:'Train & Certify', desc:'We provide free role-specific training modules covering childcare, cooking hygiene, office etiquette, first aid, and more.' },
              { icon:'🤝', title:'Match & Place', desc:'Our smart matching system connects the right worker to the right employer based on skill, location, availability, and preference.' },
              { icon:'💳', title:'Protect Payments', desc:'All salaries and fees flow through Stavera. No cash disputes, no withheld pay — transparent for everyone.' },
            ].map(item => (
              <div key={item.title} className="static-card">
                <span>{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>Our Team</h2>
          <p>Stavera was co-founded by Muhammad Ajmal Aliyu (CPO & Concept Creator) and Emmanuel Esan (COO & Operations Lead), combining technology, media, and workforce expertise to build Nigeria's most trusted staffing platform.</p>
        </section>
        <div className="static-cta">
          <h3>Ready to get started?</h3>
          <div className="static-cta-btns">
            <Link to="/employers" className="scta-btn indigo">Hire Staff</Link>
            <Link to="/workers" className="scta-btn coral">Find Work</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  return (
    <div className="static-page">
      <div className="static-hero coral-hero">
        <h1>Contact Us</h1>
        <p>We're here to help. Reach out and we'll get back to you within 2 hours.</p>
      </div>
      <div className="static-content">
        <div className="contact-layout">
          <div className="contact-info">
            <h2>Get in Touch</h2>
            <div className="contact-items">
              {[
                { icon:'📧', label:'Email', value:'support@stavera.ng', href:'mailto:support@stavera.ng' },
                { icon:'📱', label:'WhatsApp', value:'+234 802 960 9876', href:'https://wa.me/2348029609876' },
                { icon:'📍', label:'Office', value:'Ota, Ogun State, Nigeria', href:null },
                { icon:'⏰', label:'Hours', value:'Monday – Saturday, 8am – 8pm', href:null },
              ].map(item => (
                <div key={item.label} className="contact-item">
                  <span className="contact-icon">{item.icon}</span>
                  <div>
                    <strong>{item.label}</strong>
                    {item.href
                      ? <a href={item.href} target="_blank" rel="noreferrer">{item.value}</a>
                      : <p>{item.value}</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="contact-social">
              <h3>Follow Us</h3>
              <div className="contact-social-links">
                {[
                  { label:'Facebook', href:'https://facebook.com' },
                  { label:'Instagram', href:'https://instagram.com' },
                  { label:'Twitter / X', href:'https://x.com' },
                  { label:'LinkedIn', href:'https://linkedin.com' },
                ].map(s => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="contact-social-btn">{s.label}</a>
                ))}
              </div>
            </div>
          </div>
          <div className="contact-form-card">
            <h2>Send a Message</h2>
            <label>Your Name</label>
            <input placeholder="Full name" />
            <label>Email Address</label>
            <input type="email" placeholder="you@email.com" />
            <label>Subject</label>
            <select>
              <option>General Enquiry</option>
              <option>I want to hire staff</option>
              <option>I want to register as a worker</option>
              <option>Technical Support</option>
              <option>Payment Issue</option>
              <option>Report a Problem</option>
            </select>
            <label>Message</label>
            <textarea rows={5} placeholder="Tell us how we can help you..." />
            <button className="contact-submit">Send Message →</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PrivacyPage() {
  return (
    <div className="static-page">
      <div className="static-hero dark-hero">
        <h1>Privacy & Safety Policy</h1>
        <p>Last updated: July 2025 · Stavera Technologies, Ota, Ogun State, Nigeria</p>
      </div>
      <div className="static-content prose">
        {[
          { title:'1. Information We Collect', body:'We collect information you provide when registering, including your full name, email address, phone number, state of residence, and for workers, your National Identification Number (NIN). We also collect usage data such as pages visited, searches performed, and interactions with the platform.' },
          { title:'2. How We Use Your Information', body:'Your information is used to: create and manage your Stavera account; verify your identity and conduct background checks (workers only); match workers with employers; process payments; send platform notifications and job alerts; improve our services; and comply with Nigerian law.' },
          { title:'3. NIN and Identity Data', body:'Workers\' NIN data is encrypted at rest and in transit. NIN details are used solely for identity verification purposes and are never shared with employers, third parties, or used for any other purpose. Only Stavera\'s verification team has access to NIN data.' },
          { title:'4. Data Sharing', body:'We do not sell your personal data to any third party. We may share data with: payment processors (Paystack) for payment transactions; background check partners for worker verification; and law enforcement when required by Nigerian law.' },
          { title:'5. Platform Safety', body:'Stavera takes safety seriously. All workers are background-checked before appearing on the platform. Employers and workers are both rated and reviewed. We have a dedicated support team handling disputes and misconduct reports. Any account found to violate our community standards will be suspended immediately.' },
          { title:'6. Worker Safety', body:'We advise all workers to: never share personal banking details directly with employers; always conduct first meetings in safe, public or professional settings; report any threatening or inappropriate behaviour to Stavera immediately via support@stavera.ng.' },
          { title:'7. Data Retention', body:'We retain your account data for as long as your account is active. If you delete your account, your personal data is removed within 30 days. Transaction records are retained for 7 years as required by Nigerian financial regulations.' },
          { title:'8. Your Rights', body:'You have the right to: access the personal data we hold about you; correct inaccurate data; request deletion of your data; withdraw consent at any time. To exercise these rights, email privacy@stavera.ng.' },
          { title:'9. Contact', body:'For privacy-related enquiries, contact us at privacy@stavera.ng or write to: Stavera Technologies, Ota, Ogun State, Nigeria.' },
        ].map(section => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

export function BlogPage() {
  const posts = [
    { id:1, title:'5 Things to Check Before Hiring a Domestic Worker in Nigeria', date:'July 10, 2025', category:'For Employers', excerpt:'Hiring domestic help is a big decision. Here are five essential checks every Nigerian household should make before bringing someone into their home.', emoji:'🏠' },
    { id:2, title:'How to Earn More as a Verified Stavera Worker', date:'July 8, 2025', category:'For Workers', excerpt:'Workers with certifications earn 30-50% more than unverified ones. Here is how to complete your training, build your profile, and command premium rates.', emoji:'💰' },
    { id:3, title:'Why NIN Verification Matters for Domestic Workers', date:'July 5, 2025', category:'Safety', excerpt:'Your NIN is more than just an ID. On Stavera, it is your gateway to trust, higher-paying jobs, and platform-backed protection.', emoji:'🔐' },
    { id:4, title:'Corporate Staffing in Nigeria: Why SMEs Should Use Stavera', date:'July 3, 2025', category:'For Employers', excerpt:'Small and medium businesses across Nigeria are discovering a smarter way to hire office cleaners, assistants, and facility staff. Here is why Stavera makes business sense.', emoji:'🏢' },
    { id:5, title:'Understanding Your Rights as a Domestic Worker in Nigeria', date:'June 28, 2025', category:'For Workers', excerpt:'Every worker deserves fair treatment, timely pay, and a safe environment. Know your rights and how Stavera protects you throughout every placement.', emoji:'⚖️' },
    { id:6, title:'How Stavera is Changing the Domestic Workforce in Ogun State', date:'June 25, 2025', category:'News', excerpt:'Since launching in Ota, Stavera has helped hundreds of workers find stable employment while giving local families trusted, professional household help.', emoji:'📍' },
  ]

  return (
    <div className="static-page">
      <div className="static-hero yellow-hero">
        <h1>Stavera Worker Blog</h1>
        <p>Tips, guides, and insights for workers and employers across Nigeria.</p>
      </div>
      <div className="static-content">
        <div className="blog-grid">
          {posts.map(post => (
            <div key={post.id} className="blog-card">
              <div className="blog-emoji">{post.emoji}</div>
              <span className="blog-category">{post.category}</span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <div className="blog-footer">
                <span className="blog-date">{post.date}</span>
                <button className="blog-read">Read More →</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
