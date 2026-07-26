import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import './Admin.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'verifications', label: 'Verifications', icon: '🔐' },
  { id: 'workers', label: 'Workers', icon: '👷' },
  { id: 'employers', label: 'Employers', icon: '🏢' },
  { id: 'jobs', label: 'Jobs', icon: '📋' },
  { id: 'payments', label: 'Payments', icon: '💳' },
  { id: 'requests', label: 'Staff Requests', icon: '📩' },
  { id: 'disputes', label: 'Disputes', icon: '⚖️' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
]

function useFetch(url, token, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!url) return
    setLoading(true)
    try {
      const res = await fetch(`${API}${url}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const json = await res.json()
      if (json.success !== false) setData(json)
      else setError(json.message || 'Failed to load')
    } catch {
      setError('Connection error')
    }
    setLoading(false)
  }, [url, token])

  useEffect(() => { load() }, [load, ...deps])
  return { data, loading, error, refetch: load }
}

export default function Admin() {
  const { user, token, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [toast, setToast] = useState(null)
  const [workerSearch, setWorkerSearch] = useState('')
  const [employerSearch, setEmployerSearch] = useState('')
  const [actionLoading, setActionLoading] = useState({})

  if (!user) return <Navigate to="/" />
  if (user.role !== 'admin') return <Navigate to="/" />

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const apiAction = async (method, path, body = null) => {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: body ? JSON.stringify(body) : null
    })
    return res.json()
  }

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <div className="logo-mark-admin">S</div>
          <div>
            <span className="admin-logo-text">Stavera</span>
            <span className="admin-tag">Admin Panel</span>
          </div>
        </div>

        <nav className="admin-nav">
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-user-card">
          <div className="admin-av">
            {user.fullName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user.fullName?.split(' ')[0]}</strong>
            <span>Super Admin</span>
          </div>
        </div>
        <button className="admin-logout-btn" onClick={logout}>Sign Out</button>
      </aside>

      {/* MAIN */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 className="admin-page-title">
              {SIDEBAR_ITEMS.find(i => i.id === activeTab)?.icon}{' '}
              {SIDEBAR_ITEMS.find(i => i.id === activeTab)?.label}
            </h1>
            <p className="admin-page-sub">
              {new Date().toDateString()} · Welcome back, {user.fullName?.split(' ')[0]}
            </p>
          </div>
        </div>

        <div className="admin-content">
          {activeTab === 'overview' && <OverviewTab token={token} showToast={showToast} setActiveTab={setActiveTab} apiAction={apiAction} />}
          {activeTab === 'verifications' && <VerificationsTab token={token} showToast={showToast} apiAction={apiAction} />}
          {activeTab === 'workers' && <WorkersTab token={token} showToast={showToast} search={workerSearch} setSearch={setWorkerSearch} apiAction={apiAction} />}
          {activeTab === 'employers' && <EmployersTab token={token} showToast={showToast} search={employerSearch} setSearch={setEmployerSearch} apiAction={apiAction} />}
          {activeTab === 'jobs' && <JobsTab token={token} showToast={showToast} apiAction={apiAction} />}
          {activeTab === 'payments' && <PaymentsTab />}
          {activeTab === 'requests' && <RequestsTab token={token} showToast={showToast} apiAction={apiAction} />}
          {activeTab === 'disputes' && <DisputesTab />}
          {activeTab === 'settings' && <SettingsTab showToast={showToast} />}
        </div>
      </main>

      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  )
}

// ── OVERVIEW TAB ──────────────────────────────────
function OverviewTab({ token, showToast, setActiveTab, apiAction }) {
  const { data, loading, refetch } = useFetch('/admin/stats', token)

  if (loading) return <Loader />

  const stats = data?.stats || {}
  const recentWorkers = data?.recentWorkers || []
  const recentJobs = data?.recentJobs || []

  return (
    <div className="fade-up">
      <div className="stats-grid-admin">
        {[
          { label:'Total Workers', value: stats.totalWorkers ?? 0, change: `${stats.verifiedWorkers ?? 0} verified`, icon:'👷', color:'#4F46E5' },
          { label:'Total Employers', value: stats.totalEmployers ?? 0, change: 'registered employers', icon:'🏢', color:'#10B981' },
          { label:'Open Jobs', value: stats.openJobs ?? 0, change: `${stats.totalJobs ?? 0} total posted`, icon:'📋', color:'#F59E0B' },
          { label:'Pending Verifications', value: stats.pendingVerifications ?? 0, change: 'awaiting review', icon:'🔐', color:'#EF4444' },
          { label:'Total Reviews', value: stats.totalReviews ?? 0, change: 'platform ratings', icon:'⭐', color:'#8B5CF6' },
          { label:'Platform Status', value: '✅', change: 'All systems running', icon:'🚀', color:'#10B981' },
        ].map(s => (
          <div key={s.label} className="stat-card-admin" style={{'--sc': s.color}}>
            <div className="stat-card-top">
              <span className="stat-card-icon">{s.icon}</span>
              <span className="stat-card-value">{s.value}</span>
            </div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-change">{s.change}</div>
          </div>
        ))}
      </div>

      {stats.pendingVerifications > 0 && (
        <div className="admin-alert">
          <span>🔐</span>
          <div>
            <strong>{stats.pendingVerifications} worker{stats.pendingVerifications !== 1 ? 's' : ''} waiting for verification</strong>
            <p>Review and approve their NIN submissions to get them live on the platform.</p>
          </div>
          <button onClick={() => setActiveTab('verifications')}>Review Now →</button>
        </div>
      )}

      {stats.openJobs > 0 && (
        <div className="admin-alert" style={{background:'#EEF2FF',borderColor:'#C7D2FE'}}>
          <span>📋</span>
          <div>
            <strong>{stats.openJobs} open job{stats.openJobs !== 1 ? 's' : ''} posted by employers</strong>
            <p>Employers have posted jobs and are waiting for worker matches. Review and assist with placements.</p>
          </div>
          <button onClick={() => setActiveTab('jobs')} style={{background:'var(--indigo)',color:'white'}}>View Jobs →</button>
        </div>
      )}

      {stats.pendingApplications > 0 && (
        <div className="admin-alert" style={{background:'#F0FDF4',borderColor:'#DCFCE7'}}>
          <span>🙋</span>
          <div>
            <strong>{stats.pendingApplications} worker application{stats.pendingApplications !== 1 ? 's' : ''} pending review</strong>
            <p>Workers have applied to employer job postings. Review applications and help coordinate placements.</p>
          </div>
          <button onClick={() => setActiveTab('jobs')} style={{background:'#10B981',color:'white'}}>View Applications →</button>
        </div>
      )}

      {stats.pendingRequests > 0 && (
        <div className="admin-alert" style={{background:'#FFFBEB',borderColor:'#FDE68A'}}>
          <span>📩</span>
          <div>
            <strong>{stats.pendingRequests} staff request{stats.pendingRequests !== 1 ? 's' : ''} from employers</strong>
            <p>Employers have submitted staff requests through Browse Staff. Contact them to complete placements.</p>
          </div>
          <button onClick={() => setActiveTab('requests')} style={{background:'#F59E0B',color:'white'}}>View Requests →</button>
        </div>
      )}

      <div className="admin-two-col">
        <div className="admin-panel">
          <div className="panel-header">
            <h3>Recently Registered Workers</h3>
            <button className="panel-link" onClick={() => setActiveTab('workers')}>View All →</button>
          </div>
          {recentWorkers.length === 0 ? (
            <EmptyState msg="No workers registered yet" />
          ) : (
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Skill</th><th>State</th><th>Status</th><th>Joined</th></tr></thead>
              <tbody>
                {recentWorkers.map(w => (
                  <tr key={w._id}>
                    <td><strong>{w.fullName}</strong></td>
                    <td>{w.primarySkill || '—'}</td>
                    <td><span className="loc-tag">{w.state || '—'}</span></td>
                    <td><span className={`status-pill ${w.ninVerified ? 'verified' : 'pending'}`}>{w.ninVerified ? '✓ Verified' : '⏳ Pending'}</span></td>
                    <td className="muted">{new Date(w.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-panel">
          <div className="panel-header">
            <h3>Recent Job Postings</h3>
            <button className="panel-link" onClick={() => setActiveTab('jobs')}>View All →</button>
          </div>
          {recentJobs.length === 0 ? (
            <EmptyState msg="No jobs posted yet" />
          ) : (
            <table className="admin-table">
              <thead><tr><th>Job</th><th>Employer</th><th>Location</th><th>Status</th></tr></thead>
              <tbody>
                {recentJobs.map(j => (
                  <tr key={j._id}>
                    <td><strong>{j.title}</strong></td>
                    <td>{j.employer?.fullName || j.employer?.organisationName || '—'}</td>
                    <td><span className="loc-tag">{j.location?.state || '—'}</span></td>
                    <td><span className={`status-pill ${j.status}`}>{j.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

// ── VERIFICATIONS TAB ─────────────────────────────
function VerificationsTab({ token, showToast, apiAction }) {
  const [actionLoading, setActionLoading] = useState({})
  const [verifyStatus, setVerifyStatus] = useState({})
  const { data, loading, refetch } = useFetch('/admin/users?role=worker&verified=false', token)

  const pendingWorkers = (data?.users || []).filter(w => w.nin || !w.ninVerified)

  const handleVerify = async (id, name) => {
    setActionLoading(p => ({ ...p, [id]: true }))
    const res = await apiAction('PUT', `/admin/verify-worker/${id}`)
    setActionLoading(p => ({ ...p, [id]: false }))
    if (res.success) {
      setVerifyStatus(p => ({ ...p, [id]: 'verified' }))
      showToast(`✅ ${name} has been verified`)
      refetch()
    } else {
      showToast(`❌ Failed: ${res.message}`, 'error')
    }
  }

  const handleReject = async (id, name) => {
    setActionLoading(p => ({ ...p, [id]: true }))
    const res = await apiAction('PUT', `/admin/reject-worker/${id}`)
    setActionLoading(p => ({ ...p, [id]: false }))
    if (res.success) {
      setVerifyStatus(p => ({ ...p, [id]: 'rejected' }))
      showToast(`❌ ${name}'s application rejected`, 'error')
      refetch()
    } else {
      showToast(`Failed: ${res.message}`, 'error')
    }
  }

  if (loading) return <Loader />

  return (
    <div className="fade-up">
      {pendingWorkers.length === 0 ? (
        <div className="admin-panel">
          <EmptyState msg="🎉 No pending verifications! All workers have been reviewed." />
        </div>
      ) : (
        <div className="admin-panel">
          <div className="panel-header">
            <h3>Workers Pending Verification <span className="urgent-count">{pendingWorkers.length} pending</span></h3>
          </div>
          <table className="admin-table verif-table">
            <thead>
              <tr><th>Worker</th><th>Skill</th><th>State</th><th>Phone</th><th>NIN Submitted</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {pendingWorkers.map(w => (
                <tr key={w._id}>
                  <td>
                    <div className="table-worker-cell">
                      <div className="table-av">{w.fullName?.charAt(0)}</div>
                      <div>
                        <strong>{w.fullName}</strong>
                        <div style={{fontSize:11,color:'var(--gray-400)'}}>{w.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{w.primarySkill || '—'}</td>
                  <td><span className="loc-tag">{w.state || '—'}</span></td>
                  <td className="muted">{w.phone}</td>
                  <td>
                    {w.nin
                      ? <span className="status-pill success">✓ Submitted</span>
                      : <span className="status-pill failed">✗ Not yet</span>}
                  </td>
                  <td className="muted">{new Date(w.createdAt).toLocaleDateString()}</td>
                  <td>
                    {verifyStatus[w._id] ? (
                      <span className={`status-pill ${verifyStatus[w._id]}`}>{verifyStatus[w._id]}</span>
                    ) : (
                      <div className="verif-actions">
                        <button
                          className="btn-approve"
                          disabled={actionLoading[w._id]}
                          onClick={() => handleVerify(w._id, w.fullName)}
                        >
                          {actionLoading[w._id] ? '...' : '✓ Verify'}
                        </button>
                        <button
                          className="btn-reject"
                          disabled={actionLoading[w._id]}
                          onClick={() => handleReject(w._id, w.fullName)}
                        >
                          ✕ Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── WORKERS TAB ───────────────────────────────────
function WorkersTab({ token, showToast, search, setSearch, apiAction }) {
  const { data, loading, refetch } = useFetch('/admin/users?role=worker', token)
  const workers = data?.users || []

  const filtered = workers.filter(w =>
    !search ||
    w.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    w.primarySkill?.toLowerCase().includes(search.toLowerCase()) ||
    w.state?.toLowerCase().includes(search.toLowerCase()) ||
    w.email?.toLowerCase().includes(search.toLowerCase())
  )

  const handleToggle = async (id, name, isActive) => {
    const res = await apiAction('PUT', `/admin/toggle-user/${id}`)
    if (res.success) {
      showToast(`${name} ${res.isActive ? 'reactivated ✅' : 'suspended ⚠️'}`)
      refetch()
    }
  }

  if (loading) return <Loader />

  return (
    <div className="fade-up">
      <div className="workers-toolbar">
        <input className="admin-search" placeholder="🔍 Search workers by name, skill, state, email..." value={search} onChange={e => setSearch(e.target.value)} />
        <span className="admin-count">{filtered.length} workers</span>
      </div>
      <div className="admin-panel">
        {workers.length === 0 ? (
          <EmptyState msg="No workers registered yet. Share your platform link to get started!" />
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Worker</th><th>Skill</th><th>State</th><th>Phone</th><th>Availability</th><th>Verified</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map(w => (
                <tr key={w._id}>
                  <td>
                    <div className="table-worker-cell">
                      <div className="table-av">{w.fullName?.charAt(0)}</div>
                      <div>
                        <strong>{w.fullName}</strong>
                        <div style={{fontSize:11,color:'var(--gray-400)'}}>{w.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{w.primarySkill || '—'}</td>
                  <td><span className="loc-tag">{w.state || '—'}</span></td>
                  <td className="muted">{w.phone}</td>
                  <td>{w.availability || '—'}</td>
                  <td>
                    <span className={`status-pill ${w.ninVerified ? 'verified' : 'pending'}`}>
                      {w.ninVerified ? '✓ Verified' : '⏳ Pending'}
                    </span>
                  </td>
                  <td className="muted">{new Date(w.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className={`row-btn ${!w.isActive ? 'reactivate' : 'danger'}`}
                        onClick={() => handleToggle(w._id, w.fullName, w.isActive)}
                      >
                        {w.isActive ? 'Suspend' : 'Reactivate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ── EMPLOYERS TAB ─────────────────────────────────
function EmployersTab({ token, showToast, search, setSearch, apiAction }) {
  const { data, loading, refetch } = useFetch('/admin/users?role=employer', token)
  const employers = data?.users || []

  const filtered = employers.filter(e =>
    !search ||
    e.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    e.organisationName?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.state?.toLowerCase().includes(search.toLowerCase())
  )

  const handleToggle = async (id, name) => {
    const res = await apiAction('PUT', `/admin/toggle-user/${id}`)
    if (res.success) {
      showToast(`${name} ${res.isActive ? 'reactivated ✅' : 'suspended ⚠️'}`)
      refetch()
    }
  }

  if (loading) return <Loader />

  return (
    <div className="fade-up">
      <div className="workers-toolbar">
        <input className="admin-search" placeholder="🔍 Search employers by name, organisation, email..." value={search} onChange={e => setSearch(e.target.value)} />
        <span className="admin-count">{filtered.length} employers</span>
      </div>
      <div className="admin-panel">
        {employers.length === 0 ? (
          <EmptyState msg="No employers registered yet." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Employer</th><th>Organisation</th><th>State</th><th>Phone</th><th>Plan</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e._id}>
                  <td>
                    <div className="table-worker-cell">
                      <div className="table-av" style={{background:'var(--indigo)'}}>{e.fullName?.charAt(0)}</div>
                      <div>
                        <strong>{e.fullName}</strong>
                        <div style={{fontSize:11,color:'var(--gray-400)'}}>{e.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{e.organisationName || 'Private Household'}</td>
                  <td><span className="loc-tag">{e.state || '—'}</span></td>
                  <td className="muted">{e.phone}</td>
                  <td><span className={`status-pill ${e.plan === 'premium' ? 'verified' : e.plan === 'corporate' ? 'filled' : 'pending'}`}>{e.plan || 'basic'}</span></td>
                  <td className="muted">{new Date(e.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className={`row-btn ${!e.isActive ? 'reactivate' : 'danger'}`}
                      onClick={() => handleToggle(e._id, e.fullName)}
                    >
                      {e.isActive ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ── JOBS TAB ──────────────────────────────────────
function JobsTab({ token, showToast, apiAction }) {
  const { data, loading, refetch } = useFetch('/admin/jobs', token)
  const jobs = data?.jobs || []
  const [expandedJob, setExpandedJob] = useState(null)

  const handleRemove = async (id) => {
    if (!confirm('Remove this job permanently?')) return
    const res = await apiAction('DELETE', `/admin/jobs/${id}`)
    if (res.success) { showToast('Job removed'); refetch() }
    else showToast(res.message, 'error')
  }

  const handleAppStatus = async (jobId, appIndex, status) => {
    const res = await apiAction('PUT', `/admin/jobs/${jobId}/application/${appIndex}`, { status })
    if (res.success) { showToast(`Application marked as ${status}`); refetch() }
  }

  if (loading) return <Loader />

  return (
    <div className="fade-up">
      <div className="admin-panel">
        {jobs.length === 0 ? (
          <EmptyState msg="No jobs posted yet. Employers need to register and post jobs." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Job Title</th><th>Employer</th><th>Location</th><th>Applications</th><th>Posted</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {jobs.map(j => (
                <>
                  <tr key={j._id}>
                    <td><strong>{j.title}</strong><div style={{fontSize:11,color:'var(--gray-400)'}}>{j.role}</div></td>
                    <td>{j.employer?.fullName || j.employer?.organisationName || '—'}</td>
                    <td><span className="loc-tag">{j.location?.state || '—'}</span></td>
                    <td>
                      <button
                        className="row-btn"
                        style={{fontWeight:700,color: j.applications?.length > 0 ? 'var(--green)' : 'var(--gray-400)'}}
                        onClick={() => setExpandedJob(expandedJob === j._id ? null : j._id)}
                      >
                        {j.applications?.length || 0} applicant{j.applications?.length !== 1 ? 's' : ''} {j.applications?.length > 0 ? '▼' : ''}
                      </button>
                    </td>
                    <td className="muted">{new Date(j.createdAt).toLocaleDateString()}</td>
                    <td><span className={`status-pill ${j.status}`}>{j.status}</span></td>
                    <td>
                      <button className="row-btn danger" onClick={() => handleRemove(j._id)}>Remove</button>
                    </td>
                  </tr>
                  {expandedJob === j._id && j.applications?.length > 0 && (
                    <tr key={`${j._id}-apps`}>
                      <td colSpan={7} style={{padding:0}}>
                        <div className="admin-applications-panel">
                          <h4>👥 Applicants for "{j.title}"</h4>
                          <table className="admin-table" style={{marginTop:10}}>
                            <thead>
                              <tr><th>Worker</th><th>Applied</th><th>Message</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                              {j.applications.map((app, idx) => (
                                <tr key={idx}>
                                  <td><strong>{app.worker?.fullName || app.worker || 'Worker'}</strong></td>
                                  <td className="muted">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                  <td className="issue-cell">{app.message || '—'}</td>
                                  <td>
                                    <div className="row-actions">
                                      <span className={`status-pill ${app.status}`}>{app.status}</span>
                                      {app.status === 'pending' && (
                                        <>
                                          <button className="btn-approve" onClick={() => handleAppStatus(j._id, idx, 'shortlisted')}>Shortlist</button>
                                          <button className="btn-approve" style={{background:'#DCFCE7',color:'#15803D'}} onClick={() => handleAppStatus(j._id, idx, 'hired')}>Hire ✓</button>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            ]}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ── PAYMENTS TAB ──────────────────────────────────
function PaymentsTab() {
  return (
    <div className="fade-up">
      <div className="admin-panel">
        <EmptyState msg="💳 Payment history will appear here once employers start paying for Premium plans via Paystack." />
      </div>
    </div>
  )
}

// ── DISPUTES TAB ──────────────────────────────────
function DisputesTab() {
  return (
    <div className="fade-up">
      <div className="admin-panel">
        <EmptyState msg="⚖️ No active disputes. Disputes submitted through the platform will appear here." />
      </div>
    </div>
  )
}

// ── SETTINGS TAB ──────────────────────────────────
function SettingsTab({ showToast }) {
  return (
    <div className="fade-up">
      <div className="settings-grid">
        <div className="admin-panel settings-panel">
          <h3>Platform Commission Rates</h3>
          <div className="setting-row">
            <div><strong>Basic Employer Commission</strong><p>% taken per successful placement</p></div>
            <div className="setting-control"><input type="number" defaultValue={10} min={1} max={30} /><span>%</span></div>
          </div>
          <div className="setting-row">
            <div><strong>Premium Employer Commission</strong><p>Reduced rate for Premium plan</p></div>
            <div className="setting-control"><input type="number" defaultValue={7} min={1} max={30} /><span>%</span></div>
          </div>
          <div className="setting-row">
            <div><strong>Worker Premium Badge Fee</strong><p>One-time fee for badge upgrade</p></div>
            <div className="setting-control"><input type="number" defaultValue={2000} /><span>₦</span></div>
          </div>
          <div className="setting-row">
            <div><strong>Premium Employer Monthly Fee</strong><p>Monthly subscription fee</p></div>
            <div className="setting-control"><input type="number" defaultValue={5000} /><span>₦</span></div>
          </div>
          <button className="save-settings-btn" onClick={() => showToast('✅ Settings saved')}>Save Settings</button>
        </div>
        <div className="admin-panel settings-panel">
          <h3>Platform Information</h3>
          <div className="setting-field"><label>Platform Name</label><input defaultValue="Stavera" /></div>
          <div className="setting-field"><label>Support Email</label><input defaultValue="support@stavera.ng" /></div>
          <div className="setting-field"><label>Admin Email</label><input defaultValue="admin@stavera.ng" /></div>
          <div className="setting-field"><label>New Admin Password</label><input type="password" placeholder="Leave blank to keep current" /></div>
          <button className="save-settings-btn" onClick={() => showToast('✅ Settings updated')}>Update Settings</button>
        </div>
      </div>
    </div>
  )
}

// ── HELPERS ───────────────────────────────────────
function Loader() {
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:60,gap:14,flexDirection:'column'}}>
      <div style={{width:36,height:36,border:'4px solid #EEF2FF',borderTop:'4px solid #4F46E5',borderRadius:'50%',animation:'spin 0.8s linear infinite'}} />
      <p style={{color:'var(--gray-400)',fontSize:14}}>Loading real data...</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

function EmptyState({ msg }) {
  return (
    <div style={{textAlign:'center',padding:'48px 24px',color:'var(--gray-400)',fontSize:14}}>
      <div style={{fontSize:40,marginBottom:14}}>📭</div>
      <p>{msg}</p>
    </div>
  )
}

// ── REQUESTS TAB ──────────────────────────────────
function RequestsTab({ token, showToast, apiAction }) {
  const { data, loading, refetch } = useFetch('/requests', token)
  const requests = data?.requests || []

  const updateStatus = async (id, status) => {
    const res = await apiAction('PUT', `/requests/${id}`, { status })
    if (res.success) {
      showToast(`✅ Request marked as ${status}`)
      refetch()
    }
  }

  if (loading) return <Loader />

  return (
    <div className="fade-up">
      {requests.length === 0 ? (
        <div className="admin-panel">
          <EmptyState msg="📩 No staff requests yet. When employers click 'Request Staff' on Browse Staff, their requests will appear here." />
        </div>
      ) : (
        <div className="admin-panel">
          <div className="panel-header">
            <h3>Staff Requests from Employers <span className="urgent-count">{requests.filter(r => r.status === 'pending').length} pending</span></h3>
          </div>
          <table className="admin-table">
            <thead>
              <tr><th>From</th><th>Worker Requested</th><th>Skill</th><th>Phone</th><th>Message</th><th>Date</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r._id}>
                  <td>
                    <strong>{r.employerName}</strong>
                    <div style={{fontSize:11,color:'var(--gray-400)'}}>{r.employerEmail}</div>
                  </td>
                  <td><strong>{r.workerName}</strong></td>
                  <td>{r.workerSkill}</td>
                  <td className="muted">{r.employerPhone || '—'}</td>
                  <td className="issue-cell">{r.message || '—'}</td>
                  <td className="muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-pill ${
                      r.status === 'hired' ? 'success' :
                      r.status === 'contacted' ? 'filled' :
                      r.status === 'closed' ? 'failed' : 'pending'
                    }`}>{r.status}</span>
                  </td>
                  <td>
                    {r.status === 'pending' && (
                      <div className="row-actions">
                        <button className="btn-approve" onClick={() => updateStatus(r._id, 'contacted')}>
                          Mark Contacted
                        </button>
                        <button className="row-btn" onClick={() => updateStatus(r._id, 'hired')}>
                          Hired ✓
                        </button>
                      </div>
                    )}
                    {r.status === 'contacted' && (
                      <button className="btn-approve" onClick={() => updateStatus(r._id, 'hired')}>
                        Mark Hired ✓
                      </button>
                    )}
                    {(r.status === 'hired' || r.status === 'closed') && (
                      <span style={{fontSize:12,color:'var(--gray-400)'}}>Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
