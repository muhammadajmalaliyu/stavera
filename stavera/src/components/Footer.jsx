import { Link } from 'react-router-dom'
import './Footer.css'

const SOCIAL_LINKS = [
  { label:'𝕏', href:'https://x.com', title:'Twitter / X' },
  { label:'in', href:'https://linkedin.com', title:'LinkedIn' },
  { label:'f', href:'https://facebook.com', title:'Facebook' },
  { label:'📷', href:'https://instagram.com', title:'Instagram' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <div className="logo-mark">S</div>
            <span>Stav<span>era</span></span>
          </Link>
          <p>Nigeria's most trusted platform for verified domestic and corporate staff. Every worker background-checked, trained, and certified.</p>
          <div className="footer-socials">
            {SOCIAL_LINKS.map(s => (
              <a
                key={s.label}
                href={s.href}
                className="social"
                target="_blank"
                rel="noopener noreferrer"
                title={s.title}
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/browse">Browse Staff</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/employers">Post a Job</Link></li>
              <li><Link to="/payments">Pricing</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Workers</h4>
            <ul>
              <li><Link to="/workers">Join as Worker</Link></li>
              <li><Link to="/workers">Get Verified</Link></li>
              <li><Link to="/workers">Training & Certs</Link></li>
              <li><Link to="/blog">Worker Blog</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Stavera</Link></li>
              <li><Link to="/privacy">Privacy & Safety</Link></li>
              <li><Link to="/privacy">Terms of Service</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2025 Stavera Technologies. All rights reserved. Built for Nigeria, scaling across Africa.</p>
        <p className="footer-tag">STaff VERified Always.</p>
        <br />
        <p className="footer-tag">Powered by: AUDIO ARTS AFRICA.</p>
      </div>
    </footer>
  )
}
