import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import './Browse.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const CATEGORIES = ['All','Nanny / Babysitter','Cook / Chef','Driver','Caregiver','Cleaner','Office Staff','Security','Gardener']
const LOCATIONS = ['All Locations','Lagos','Abuja','Port Harcourt','Kano','Ibadan','Enugu','Ogun','Delta','Anambra']
const COLORS = ['#4F46E5','#FF4D4D','#10B981','#F59E0B','#8B5CF6','#EC4899','#0EA5E9','#14B8A6']

const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length]
const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '??'

const SAMPLE_WORKERS = [
  { _id:'s1', fullName:'Fatima Abubakar', primarySkill:'Nanny / Babysitter', city:'Surulere', state:'Lagos', expectedSalary:75000, rating:4.9, totalReviews:47, availability:'full-time', ninVerified:true, isSample:true },
  { _id:'s2', fullName:'Amaka Taiwo', primarySkill:'Cook / Chef', city:'', state:'Port Harcourt', expectedSalary:80000, rating:4.7, totalReviews:31, availability:'full-time', ninVerified:true, isSample:true },
  { _id:'s3', fullName:'Chukwuemeka Obi', primarySkill:'Driver', city:'Wuse', state:'Abuja', expectedSalary:100000, rating:4.8, totalReviews:62, availability:'full-time', ninVerified:true, isSample:true },
  { _id:'s4', fullName:'Hauwa Bello', primarySkill:'Elderly Caregiver', city:'', state:'Kano', expectedSalary:75000, rating:4.9, totalReviews:28, availability:'full-time', ninVerified:true, isSample:true },
  { _id:'s5', fullName:'Ngozi Eze', primarySkill:'Housekeeper / Cleaner', city:'Ikeja', state:'Lagos', expectedSalary:50000, rating:4.8, totalReviews:54, availability:'full-time', ninVerified:true, isSample:true },
  { _id:'s6', fullName:'Tunde Adeyemi', primarySkill:'Gardener', city:'', state:'Ibadan', expectedSalary:50000, rating:4.6, totalReviews:19, availability:'part-time', ninVerified:true, isSample:true },
]

export default function Browse() {
  const { user } = useAuth()
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('All Locations')
  const [type, setType] = useState('all')
  const [contacted, setContacted] = useState([])
  const [usingRealData, setUsingRealData] = useState(false)
  const [requestModal, setRequestModal] = useState(null)

  useEffect(() => { fetchWorkers() }, [])

  const fetchWorkers = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/workers?limit=50`)
      const data = await res.json()
      if (data.success && data.workers?.length > 0) {
        setWorkers(data.workers)
        setUsingRealData(true)
      } else {
        setWorkers(SAMPLE_WORKERS)
        setUsingRealData(false)
      }
    } catch {
      setWorkers(SAMPLE_WORKERS)
      setUsingRealData(false)
    }
    setLoading(false)
  }

  const filtered = workers.filter(w => {
    const matchSearch = !search ||
      w.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      w.primarySkill?.toLowerCase().includes(search.toLowerCase()) ||
      w.state?.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || w.primarySkill?.toLowerCase().includes(category.split('/')[0].toLowerCase().trim())
    const matchLoc = location === 'All Locations' || w.state?.toLowerCase().includes(location.toLowerCase())
    const matchType = type === 'all' || w.workType === type || w.workType === 'both'
    return matchSearch && matchCat && matchLoc && matchType
  })

  const formatRate = (w) => w.expectedSalary ? `₦${w.expectedSalary.toLocaleString()}/mo` : 'Rate negotiable'
  const formatLoc = (w) => [w.city, w.state].filter(Boolean).join(', ') || 'Nigeria'

  return (
    <div className="browse-page">
      <div className="browse-hero">
        <h1>Browse Verified Staff</h1>
        <p>Every worker is NIN-verified, background-checked, and platform-certified.</p>
        <div className="browse-search">
          <span className="search-icon">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, skill, or location..." />
          <button onClick={fetchWorkers}>Search</button>
        </div>
      </div>

      <div className="browse-body">
        <aside className="browse-filters">
          <h3>Filter Staff</h3>
          <div className="filter-group">
            <label>Environment</label>
            <div className="type-toggle">
              {[['all','All'],['home','🏠 Home'],['office','🏢 Office']].map(([v,l]) => (
                <button key={v} className={type === v ? 'active' : ''} onClick={() => setType(v)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <label>Category</label>
            {CATEGORIES.map(c => (
              <div key={c} className={`filter-opt ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</div>
            ))}
          </div>
          <div className="filter-group">
            <label>Location</label>
            <select value={location} onChange={e => setLocation(e.target.value)}>
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <button className="clear-btn" onClick={() => { setSearch(''); setCategory('All'); setLocation('All Locations'); setType('all') }}>
            Clear Filters
          </button>
        </aside>

        <div className="browse-results">
          {!usingRealData && !loading && (
            <div className="browse-notice">
              <span>ℹ️</span>
              <p>Showing sample profiles. As real workers register and get verified, they will appear here automatically.</p>
            </div>
          )}
          <div className="results-header">
            <span>
              {loading ? 'Loading...' : `${filtered.length} worker${filtered.length !== 1 ? 's' : ''} found`}
              {usingRealData && <span className="live-badge">● Live</span>}
            </span>
            <select className="sort-sel"><option>Top Rated</option><option>Lowest Rate</option></select>
          </div>

          {loading ? (
            <div className="browse-loading">
              <div className="browse-spinner"></div>
              <p>Loading verified workers...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="no-results">
              <span>😔</span>
              <h3>No workers found</h3>
              <p>Try adjusting your filters</p>
              <button onClick={() => { setSearch(''); setCategory('All'); setLocation('All Locations'); setType('all') }}>Clear Filters</button>
            </div>
          ) : (
            <div className="results-grid">
              {filtered.map(w => (
                <div key={w._id} className="result-card">
                  <div className="rc-top">
                    <div className="rc-av" style={{ background: getColor(w.fullName) }}>{getInitials(w.fullName)}</div>
                    <div className="rc-info">
                      <h3>{w.fullName}</h3>
                      <p className="rc-role">{w.primarySkill}</p>
                      <p className="rc-loc">📍 {formatLoc(w)}{w.availability && ` · ${w.availability}`}</p>
                    </div>
                    <span className={`rc-verified-text ${w.ninVerified ? 'verified' : 'pending'}`}>{w.ninVerified ? '✓ Verified' : '⏳ Pending'}</span>
                  </div>
                  <div className="rc-footer">
                    <div>
                      <span className="rc-rate">{formatRate(w)}</span>
                      {w.rating > 0
                        ? <span className="rc-stars">★ {w.rating} ({w.totalReviews})</span>
                        : <span className="rc-stars rc-new">New on Stavera</span>}
                    </div>
                    <button
                      className={`rc-btn ${contacted.includes(w._id) ? 'contacted' : ''}`}
                      onClick={() => { if (!contacted.includes(w._id)) setRequestModal(w) }}
                    >
                      {contacted.includes(w._id) ? '✓ Requested' : 'Request Staff'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {requestModal && (
        <RequestModal
          worker={requestModal}
          onClose={() => setRequestModal(null)}
          onSuccess={(id) => {
            setContacted(p => [...p, id])
            setRequestModal(null)
          }}
        />
      )}
    </div>
  )
}

function RequestModal({ worker, onClose, onSuccess }) {
  const { user } = useAuth()
  const [form, setForm] = useState({
    employerName: user?.fullName || '',
    employerEmail: user?.email || '',
    employerPhone: user?.phone || '',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.employerName || !form.employerEmail) {
      setError('Please enter your name and email.'); return
    }
    setLoading(true); setError('')
    try {
      const res = await fetch(`${API}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          workerName: worker.fullName,
          workerSkill: worker.primarySkill,
          workerId: worker._id,
        })
      })
      const data = await res.json()
      if (data.success) {
        onSuccess(worker._id)
      } else {
        setError(data.message || 'Request failed. Please try again.')
      }
    } catch {
      setError('Connection error. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="req-backdrop" onClick={onClose}>
      <div className="req-modal" onClick={e => e.stopPropagation()}>
        <button className="req-close" onClick={onClose}>✕</button>
        <div className="req-worker-info">
          <div className="req-av" style={{ background: getColor(worker.fullName) }}>
            {getInitials(worker.fullName)}
          </div>
          <div>
            <h3>{worker.fullName}</h3>
            <p>{worker.primarySkill} · {[worker.city, worker.state].filter(Boolean).join(', ')}</p>
            {worker.expectedSalary && <p className="req-rate">₦{worker.expectedSalary.toLocaleString()}/mo</p>}
          </div>
        </div>
        <div className="req-divider" />
        <h4>Your Contact Details</h4>
        <p className="req-sub">Stavera will connect you with this worker within 2 hours.</p>
        {error && <div className="req-error">⚠️ {error}</div>}
        <label>Your Full Name *</label>
        <input placeholder="e.g. Mrs. Adeyemi" value={form.employerName} onChange={set('employerName')} />
        <label>Email Address *</label>
        <input type="email" placeholder="you@email.com" value={form.employerEmail} onChange={set('employerEmail')} />
        <label>Phone Number</label>
        <input placeholder="080XXXXXXXX" value={form.employerPhone} onChange={set('employerPhone')} />
        <label>Additional Message (optional)</label>
        <textarea
          placeholder={`e.g. I need ${worker.fullName?.split(' ')[0]} for live-in care, starting next week...`}
          rows={3}
          value={form.message}
          onChange={set('message')}
        />
        <button className="req-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? '⏳ Sending request...' : `Request ${worker.fullName?.split(' ')[0]} →`}
        </button>
        <p className="req-note">🔒 Your details are only shared with Stavera staff, not directly with the worker yet.</p>
      </div>
    </div>
  )
}
