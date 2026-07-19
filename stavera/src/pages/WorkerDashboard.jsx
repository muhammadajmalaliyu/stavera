import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './WorkerDashboard.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const COURSES = [
  { id:'childcare', icon:'👶', title:'Childcare Standards', desc:'Best practices for looking after children safely', duration:'45 mins', badge:'Childcare Pro' },
  { id:'cooking', icon:'🍳', title:'Cooking & Kitchen Hygiene', desc:'Safe food handling and hygiene practices', duration:'30 mins', badge:'Kitchen Certified' },
  { id:'etiquette', icon:'🤝', title:'Professional Etiquette', desc:'Communication, punctuality, and workplace conduct', duration:'20 mins', badge:'Professional Badge' },
  { id:'firstaid', icon:'🏥', title:'Basic First Aid', desc:'Emergency response and basic first aid skills', duration:'60 mins', badge:'First Aid Certified' },
  { id:'cleaning', icon:'🧹', title:'Cleaning Standards', desc:'Professional cleaning techniques and products', duration:'25 mins', badge:'Cleaning Pro' },
  { id:'driving', icon:'🚗', title:'Safe Driving Practices', desc:'Defensive driving and passenger safety', duration:'40 mins', badge:'Safe Driver' },
]

// Jobs fetched from real backend

export default function WorkerDashboard() {
  const { user, token, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [jobs, setJobs] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [jobsLoading, setJobsLoading] = useState(false)

  // Profile
  const [bio, setBio] = useState(user?.bio || '')
  const [editMode, setEditMode] = useState(false)
  const [bioLoading, setBioLoading] = useState(false)
  const [bioMsg, setBioMsg] = useState('')

  // Training
  const [completedCourses, setCompletedCourses] = useState([])
  const [trainingLoading, setTrainingLoading] = useState({})
  const [trainingFetched, setTrainingFetched] = useState(false)
  const [activeQuiz, setActiveQuiz] = useState(null)

  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)

  // Fetch training and jobs on mount
  useEffect(() => {
    if (token) {
      fetchTraining()
      fetchJobs()
      fetchMyApplications()
    }
  }, [token])

  const fetchJobs = async () => {
    setJobsLoading(true)
    try {
      const res = await fetch(`${API}/jobs?limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) setJobs(data.jobs || [])
    } catch {}
    setJobsLoading(false)
  }

  const fetchMyApplications = async () => {
    try {
      const res = await fetch(`${API}/jobs/worker/my-applications`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) setMyApplications(data.applications || [])
    } catch {}
  }

  const applyToJob = async (jobId) => {
    try {
      const res = await fetch(`${API}/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: `${user.fullName} is interested in this position.` })
      })
      const data = await res.json()
      if (data.success) {
        fetchMyApplications()
        fetchJobs()
      }
    } catch {}
  }

  const hasApplied = (jobId) => myApplications.some(a => a.job?._id === jobId)

  const fetchTraining = async () => {
    try {
      const res = await fetch(`${API}/workers/training/mine`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) {
        setCompletedCourses(data.certifications.map(c => c.title))
      }
    } catch {}
    setTrainingFetched(true)
  }

  const saveBio = async () => {
    setBioLoading(true); setBioMsg('')
    try {
      const res = await fetch(`${API}/workers/profile/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bio })
      })
      const data = await res.json()
      if (data.success) {
        setBioMsg('✅ Bio saved successfully!')
        setEditMode(false)
      } else {
        setBioMsg('❌ Failed to save. Please try again.')
      }
    } catch {
      setBioMsg('❌ Connection error. Please try again.')
    }
    setBioLoading(false)
    setTimeout(() => setBioMsg(''), 3000)
  }

  const startCourse = (course) => {
    setActiveQuiz(course)
  }

  const completeCourse = async (course) => {
    setTrainingLoading(p => ({ ...p, [course.id]: true }))
    try {
      const res = await fetch(`${API}/workers/training/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ courseId: course.id, courseTitle: course.title, badge: course.badge })
      })
      const data = await res.json()
      if (data.success && !data.alreadyDone) {
        setCompletedCourses(p => [...p, course.title])
      }
    } catch {}
    setTrainingLoading(p => ({ ...p, [course.id]: false }))
    setActiveQuiz(null)
  }

  if (!user) return null

  return (
    <div className="wd-page">
      <aside className="wd-sidebar">
        <div className="wd-logo">
          <div className="wd-logo-mark">S</div>
          <span>Stav<span>era</span></span>
        </div>
        <div className="wd-profile-mini">
          <div className="wd-av">{initials}</div>
          <div>
            <strong>{user.fullName?.split(' ')[0]}</strong>
            <span>{user.primarySkill || 'Worker'}</span>
          </div>
          {user.ninVerified
            ? <span className="verified-dot">✓</span>
            : <span className="unverified-dot">!</span>}
        </div>
        <nav className="wd-nav">
          {[
            { id:'overview', icon:'📊', label:'Overview' },
            { id:'profile', icon:'👤', label:'My Profile' },
            { id:'jobs', icon:'💼', label:'Job Matches' },
            { id:'applications', icon:'📋', label:'My Applications' },
            { id:'training', icon:'🎓', label:'Training & Badges', badge: completedCourses.length > 0 ? `${completedCourses.length}/${COURSES.length}` : null },
            { id:'upgrade', icon:'⭐', label:'Premium Badge', badge: user?.isPremium ? null : '₦2k' },
          ].map(item => (
            <button key={item.id} className={`wd-nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => setActiveTab(item.id)}>
              <span>{item.icon}</span>
              <span style={{flex:1}}>{item.label}</span>
              {item.badge && <span className="wd-nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>
        <Link to="/" className="wd-home-btn">🏠 Back to Home</Link>
        <button className="wd-logout" onClick={logout}>Sign Out</button>
      </aside>

      <main className="wd-main">

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="wd-content fade-up">
            <div className="wd-welcome">
              <div>
                <h1>Welcome back, {user.fullName?.split(' ')[0]}! 👋</h1>
                <p>Here's what's happening with your Stavera profile today.</p>
              </div>
              <div className={`wd-verify-badge ${user.ninVerified ? 'verified' : 'pending'}`}>
                {user.ninVerified ? '✓ Verified' : '⏳ Pending Verification'}
              </div>
            </div>

            <div className="wd-stats">
              {[
                { icon:'👁️', label:'Profile Views', value:'—', color:'#4F46E5' },
                { icon:'💼', label:'Job Matches', value: jobs.length, color:'#10B981' },
                { icon:'📋', label:'Applications', value: myApplications.length, color:'#F59E0B' },
                { icon:'🎓', label:'Badges Earned', value: completedCourses.length, color:'#FF4D4D' },
              ].map(s => (
                <div key={s.label} className="wd-stat" style={{'--sc': s.color}}>
                  <span className="wd-stat-icon">{s.icon}</span>
                  <span className="wd-stat-value">{s.value}</span>
                  <span className="wd-stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            {!user.ninVerified && (
              <div className="wd-verify-banner">
                <span>🔐</span>
                <div>
                  <strong>Complete your verification to start getting hired</strong>
                  <p>Submit your NIN in My Profile. Our team will verify you within 48 hours. Verified workers get 3x more job offers.</p>
                </div>
                <button onClick={() => setActiveTab('profile')}>Submit NIN →</button>
              </div>
            )}

            {completedCourses.length < COURSES.length && (
              <div className="wd-tips-panel">
                <h3>💡 Boost your profile</h3>
                <div className="wd-tips-grid">
                  {[
                    { icon:'🎓', text:`Complete training modules — ${COURSES.length - completedCourses.length} remaining`, action: () => setActiveTab('training') },
                    { icon:'📸', text:'Add a profile photo to get 3x more views', action: null },
                    { icon:'✍️', text:'Write a bio about your experience', action: () => { setActiveTab('profile'); setEditMode(true) } },
                    { icon:'🪪', text:'Submit your NIN to get verified faster', action: () => setActiveTab('profile') },
                  ].map(t => (
                    <div key={t.text} className="wd-tip" onClick={t.action} style={t.action ? {cursor:'pointer'} : {}}>
                      <span>{t.icon}</span>
                      <p>{t.text} {t.action && <span style={{color:'var(--coral)',fontWeight:700}}>→</span>}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="wd-section">
              <div className="wd-section-header">
                <h3>🔥 Latest job matches</h3>
                <button onClick={() => setActiveTab('jobs')}>See all →</button>
              </div>
              {jobsLoading ? (
                <p style={{color:'var(--gray-400)',fontSize:14,padding:'12px 0'}}>Loading job matches...</p>
              ) : jobs.length === 0 ? (
                <p style={{color:'var(--gray-400)',fontSize:14,padding:'12px 0'}}>No job postings yet. Check back soon!</p>
              ) : jobs.slice(0,2).map(job => (
                <div key={job._id} className="wd-job-card">
                  <div className="wd-job-info">
                    <strong>{job.title}</strong>
                    <span>{job.employer?.fullName || job.employer?.organisationName || 'Employer'} · {job.location?.state}</span>
                    <span className="wd-job-pay">{job.salaryMin || job.salaryMax ? `₦${(job.salaryMax||job.salaryMin).toLocaleString()}/mo` : 'Salary negotiable'}</span>
                  </div>
                  <div className="wd-job-right">
                    <span className="wd-match">{job.role === user?.primarySkill ? '95%' : '80%'} match</span>
                    <button
                      className={`wd-apply-btn ${hasApplied(job._id) ? 'applied' : ''}`}
                      onClick={() => !hasApplied(job._id) && applyToJob(job._id)}
                    >
                      {hasApplied(job._id) ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <div className="wd-content fade-up">
            <div className="wd-section-title">
              <h2>My Profile</h2>
              {!editMode
                ? <button className="wd-edit-btn" onClick={() => setEditMode(true)}>✏️ Edit Bio</button>
                : <div style={{display:'flex',gap:10}}>
                    <button className="wd-edit-btn" onClick={saveBio} disabled={bioLoading} style={{background:'var(--green)'}}>
                      {bioLoading ? '⏳ Saving...' : '✅ Save Bio'}
                    </button>
                    <button className="wd-edit-btn" onClick={() => { setEditMode(false); setBio(user?.bio || '') }} style={{background:'var(--gray-400)'}}>Cancel</button>
                  </div>
              }
            </div>
            {bioMsg && <div className="wd-bio-msg">{bioMsg}</div>}

            <div className="wd-profile-card">
              <div className="wd-profile-av-large">{initials}</div>
              <div className="wd-profile-details">
                <h2>{user.fullName}</h2>
                <p className="wd-profile-role">{user.primarySkill || 'Domestic Worker'} · {user.state || 'Nigeria'}</p>
                <div className="wd-profile-tags">
                  {user.availability && <span>{user.availability}</span>}
                  {user.ninVerified && <span className="tag-verified">✓ NIN Verified</span>}
                  {completedCourses.map(c => <span key={c} className="tag-badge">🎓 {c}</span>)}
                </div>
              </div>
            </div>

            <div className="wd-info-grid">
              <div className="wd-info-item"><label>Full Name</label><p>{user.fullName}</p></div>
              <div className="wd-info-item"><label>Email</label><p>{user.email}</p></div>
              <div className="wd-info-item"><label>Phone</label><p>{user.phone}</p></div>
              <div className="wd-info-item"><label>State</label><p>{user.state || '—'}</p></div>
              <div className="wd-info-item"><label>Primary Skill</label><p>{user.primarySkill || '—'}</p></div>
              <div className="wd-info-item"><label>Availability</label><p>{user.availability || '—'}</p></div>
            </div>

            <div className="wd-bio-section">
              <label>About Me</label>
              {editMode ? (
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Write a short bio about your experience, skills, and what makes you great at your job. This is what employers read first!"
                  rows={5}
                />
              ) : (
                <p className="wd-bio-text">
                  {bio || <span style={{color:'var(--gray-400)',fontStyle:'italic'}}>No bio yet. Click "Edit Bio" to add one — employers read this first!</span>}
                </p>
              )}
            </div>

            {!user.ninVerified && (
              <div className="wd-nin-section">
                <h3>🔐 Submit your NIN for verification</h3>
                <p>Your identity will be confirmed within 48 hours. Required before employers can contact you.</p>
                <NINForm token={useAuth().token} />
              </div>
            )}
          </div>
        )}

        {/* JOB MATCHES */}
        {activeTab === 'jobs' && (
          <div className="wd-content fade-up">
            <h2>💼 Your Job Matches</h2>
            <p className="wd-tab-sub">Jobs matched to your skill, location, and availability.</p>
            <div className="wd-jobs-list">
              {jobsLoading ? (
                <div style={{textAlign:'center',padding:40,color:'var(--gray-400)'}}>Loading available jobs...</div>
              ) : jobs.length === 0 ? (
                <div className="wd-empty">
                  <span>📭</span>
                  <h3>No jobs posted yet</h3>
                  <p>Employers haven't posted any jobs yet. Check back soon or make sure your profile is complete so you get notified first!</p>
                </div>
              ) : jobs.map(job => (
                <div key={job._id} className="wd-job-card-full">
                  <div className="wd-job-match-bar">
                    <span className="wd-match-badge">{job.role === user?.primarySkill ? '95%' : '80%'} match</span>
                    <span className="wd-job-posted">{new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3>{job.title}</h3>
                  <p className="wd-job-employer">{job.employer?.fullName || job.employer?.organisationName || 'Employer'}</p>
                  <p className="wd-job-location">📍 {[job.location?.city, job.location?.state].filter(Boolean).join(', ')}</p>
                  <p className="wd-job-salary">{job.salaryMax ? `₦${job.salaryMax.toLocaleString()}/mo` : 'Salary negotiable'}</p>
                  {job.description && <p style={{fontSize:13,color:'var(--gray-600)',marginBottom:14,lineHeight:1.6}}>{job.description}</p>}
                  <button
                    className={`wd-apply-btn-full ${hasApplied(job._id) ? 'applied' : ''}`}
                    onClick={() => !hasApplied(job._id) && applyToJob(job._id)}
                  >
                    {hasApplied(job._id) ? '✓ Application Sent' : 'Apply for this Job'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {activeTab === 'applications' && (
          <div className="wd-content fade-up">
            <h2>📋 My Applications</h2>
            <p className="wd-tab-sub">Track the status of jobs you have applied to.</p>
            {myApplications.length === 0 ? (
              <div className="wd-empty">
                <span>📭</span>
                <h3>No applications yet</h3>
                <p>Go to Job Matches and apply to your first job!</p>
                <button onClick={() => setActiveTab('jobs')}>Browse Job Matches</button>
              </div>
            ) : (
              <div className="wd-apps-list">
                {myApplications.map((app, i) => (
                  <div key={i} className="wd-app-card">
                    <div className="wd-app-info">
                      <strong>{app.job?.title || 'Job Position'}</strong>
                      <span>{app.job?.employer?.fullName || 'Employer'} · {app.job?.location?.state}</span>
                      <span>{app.job?.salaryMax ? `₦${app.job.salaryMax.toLocaleString()}/mo` : 'Salary negotiable'}</span>
                    </div>
                    <span className={`wd-app-status ${app.application?.status || 'pending'}`}>
                      {app.application?.status === 'hired' ? '🎉 Hired!' :
                       app.application?.status === 'shortlisted' ? '⭐ Shortlisted' :
                       app.application?.status === 'rejected' ? '❌ Not Selected' :
                       '⏳ Under Review'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TRAINING */}
        {activeTab === 'training' && (
          <div className="wd-content fade-up">
            <div className="wd-section-title">
              <h2>🎓 Training & Certification</h2>
              <div className="wd-training-progress">
                <span>{completedCourses.length}/{COURSES.length} completed</span>
                <div className="wd-progress-bar">
                  <div className="wd-progress-fill" style={{width:`${(completedCourses.length/COURSES.length)*100}%`}}></div>
                </div>
              </div>
            </div>
            <p className="wd-tab-sub">Complete modules to earn badges that appear on your profile and increase your hire rate.</p>

            {completedCourses.length === COURSES.length && (
              <div className="wd-all-done">
                🏆 Congratulations! You have completed all training modules. Your profile is now fully certified!
              </div>
            )}

            <div className="wd-training-grid">
              {COURSES.map(course => {
                const isDone = completedCourses.includes(course.title)
                const isLoading = trainingLoading[course.id]
                return (
                  <div key={course.id} className={`wd-course-card ${isDone ? 'done' : ''}`}>
                    <div className="wd-course-icon">{course.icon}</div>
                    {isDone && <div className="wd-course-badge-earned">✓ Completed</div>}
                    <h4>{course.title}</h4>
                    <p>{course.desc}</p>
                    <div className="wd-course-meta">
                      <span>⏱ {course.duration}</span>
                      <span>🏅 {course.badge}</span>
                    </div>
                    {isDone ? (
                      <div className="wd-course-done-msg">
                        🎖️ Badge earned: <strong>{course.badge}</strong>
                      </div>
                    ) : (
                      <button
                        className="wd-course-btn"
                        onClick={() => startCourse(course)}
                        disabled={isLoading}
                      >
                        {isLoading ? '⏳ Saving...' : 'Start Module →'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

      </main>

      {/* UPGRADE TAB */}
      {activeTab === 'upgrade' && <UpgradeTab user={user} token={token} />}

      {/* QUIZ MODAL */}
      {activeQuiz && (
        <QuizModal
          course={activeQuiz}
          onComplete={() => completeCourse(activeQuiz)}
          onClose={() => setActiveQuiz(null)}
        />
      )}
    </div>
  )
}

// ── NIN FORM ─────────────────────────────────────
function NINForm({ token }) {
  const [nin, setNin] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const submit = async () => {
    if (nin.length !== 11) { setMsg('⚠️ NIN must be exactly 11 digits'); return }
    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/workers/verify-nin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nin })
      })
      const data = await res.json()
      setMsg(data.success ? '✅ NIN submitted! Verification takes up to 48 hours.' : `❌ ${data.message}`)
    } catch {
      setMsg('❌ Connection error. Try again.')
    }
    setLoading(false)
  }

  return (
    <>
      {msg && <div className="wd-nin-msg">{msg}</div>}
      <div className="wd-nin-form">
        <input placeholder="Enter your 11-digit NIN" maxLength={11} value={nin} onChange={e => setNin(e.target.value.replace(/\D/g,''))} />
        <button onClick={submit} disabled={loading || nin.length !== 11}>
          {loading ? '⏳ Submitting...' : 'Submit NIN'}
        </button>
      </div>
      <p className="wd-nin-note">🔒 Your NIN is encrypted and never shared with employers.</p>
    </>
  )
}

// ── QUIZ MODAL ────────────────────────────────────
const QUIZ_QUESTIONS = {
  childcare: [
    { q:'At what age can a child be left alone briefly?', options:['2 years','5 years','Never under 10 years','12 years'], answer: 2 },
    { q:'What do you do if a child has a fever above 39°C?', options:['Give paracetamol and monitor','Ignore it','Give ice bath','Give adult medicine'], answer: 0 },
    { q:'How often should you wash your hands when caring for a child?', options:['Once daily','Before and after every task','Only when dirty','Weekly'], answer: 1 },
  ],
  cooking: [
    { q:'What is the safe minimum internal temperature for cooked chicken?', options:['60°C','74°C','90°C','50°C'], answer: 1 },
    { q:'How long can cooked food safely sit at room temperature?', options:['8 hours','4 hours','2 hours','1 hour'], answer: 2 },
    { q:'When should you wash your hands in the kitchen?', options:['Only before cooking','Before, during, and after handling food','After cooking only','Once per day'], answer: 1 },
  ],
  etiquette: [
    { q:'What is the best way to handle a disagreement with your employer?', options:['Argue loudly','Quit immediately','Calmly discuss it privately','Ignore the issue'], answer: 2 },
    { q:'If you will be late, what should you do?', options:['Say nothing','Call ahead as early as possible','Send a message after arriving','Arrive without notice'], answer: 1 },
    { q:'How should you dress for work as a domestic worker?', options:['Any casual wear','Clean, neat, appropriate clothes','Fashion clothes only','Does not matter'], answer: 1 },
  ],
  firstaid: [
    { q:'What does CPR stand for?', options:['Careful Patient Response','Cardiopulmonary Resuscitation','Critical Patient Recovery','None of these'], answer: 1 },
    { q:'For a bleeding wound, what is the first step?', options:['Apply ice','Apply direct pressure','Give water','Call a friend'], answer: 1 },
    { q:'If someone is choking, what do you do first?', options:['Give water','Perform abdominal thrusts (Heimlich)','Lay them down','Slap their back once'], answer: 1 },
  ],
  cleaning: [
    { q:'Which product should NEVER be mixed with bleach?', options:['Water','Ammonia-based cleaners','Vinegar only','Dish soap only'], answer: 1 },
    { q:'How often should kitchen surfaces be disinfected?', options:['Weekly','Monthly','Daily or after food prep','Yearly'], answer: 2 },
    { q:'What is the correct order for cleaning a room?', options:['Floor first, then surfaces','Surfaces first, then floor','Any order is fine','Start from the door'], answer: 1 },
  ],
  driving: [
    { q:'What should you do when a passenger is not wearing a seatbelt?', options:['Drive anyway','Ask them to put it on before moving','Only remind them once','It is not your responsibility'], answer: 1 },
    { q:'What is the safe following distance in normal conditions?', options:['1 second','3 seconds','10 seconds','Half a second'], answer: 1 },
    { q:'What should you do if you feel drowsy while driving?', options:['Open the window and continue','Stop safely and rest','Drive faster to arrive sooner','Drink cold water and continue'], answer: 1 },
  ],
}

function QuizModal({ course, onComplete, onClose }) {
  const questions = QUIZ_QUESTIONS[course.id] || []
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [done, setDone] = useState(false)
  const [score, setScore] = useState(0)

  const handleAnswer = (idx) => {
    setSelected(idx)
  }

  const handleNext = () => {
    const correct = selected === questions[current].answer
    const newAnswers = [...answers, { selected, correct }]
    setAnswers(newAnswers)
    setSelected(null)

    if (current + 1 >= questions.length) {
      const finalScore = newAnswers.filter(a => a.correct).length
      setScore(finalScore)
      setDone(true)
    } else {
      setCurrent(c => c + 1)
    }
  }

  const passed = score >= Math.ceil(questions.length * 0.7) // 70% to pass

  return (
    <div className="quiz-backdrop" onClick={onClose}>
      <div className="quiz-modal" onClick={e => e.stopPropagation()}>
        <button className="req-close" onClick={onClose}>✕</button>
        <div className="quiz-header">
          <span className="quiz-icon">{course.icon}</span>
          <div>
            <h3>{course.title}</h3>
            <p>Quick assessment · {questions.length} questions · Pass mark: 70%</p>
          </div>
        </div>

        {!done ? (
          <>
            <div className="quiz-progress">
              <span>Question {current + 1} of {questions.length}</span>
              <div className="quiz-prog-bar">
                <div className="quiz-prog-fill" style={{width:`${((current)/questions.length)*100}%`}}></div>
              </div>
            </div>

            <div className="quiz-question">{questions[current]?.q}</div>

            <div className="quiz-options">
              {questions[current]?.options.map((opt, idx) => (
                <button
                  key={idx}
                  className={`quiz-option ${selected === idx ? 'selected' : ''}`}
                  onClick={() => handleAnswer(idx)}
                >
                  <span className="quiz-opt-letter">{String.fromCharCode(65+idx)}</span>
                  {opt}
                </button>
              ))}
            </div>

            <button
              className="quiz-next"
              onClick={handleNext}
              disabled={selected === null}
            >
              {current + 1 >= questions.length ? 'Submit →' : 'Next Question →'}
            </button>
          </>
        ) : (
          <div className="quiz-result">
            <div className="quiz-result-icon">{passed ? '🏆' : '📚'}</div>
            <h3>{passed ? 'Congratulations! You passed!' : 'Not quite — try again!'}</h3>
            <p className="quiz-score">Score: <strong>{score}/{questions.length}</strong> ({Math.round((score/questions.length)*100)}%)</p>
            {passed ? (
              <>
                <p className="quiz-badge-msg">🎖️ You've earned the <strong>{course.badge}</strong> badge!</p>
                <button className="quiz-claim" onClick={onComplete}>
                  Claim My Badge →
                </button>
              </>
            ) : (
              <>
                <p style={{color:'var(--gray-600)',fontSize:14,marginBottom:20}}>You need 70% to pass. Review the material and try again.</p>
                <button className="quiz-retry" onClick={() => { setCurrent(0); setSelected(null); setAnswers([]); setDone(false); setScore(0) }}>
                  Try Again
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── UPGRADE TAB ───────────────────────────────────
function UpgradeTab({ user, token }) {
  const [form, setForm] = useState({ name: user?.fullName || '', email: user?.email || '' })
  const [paying, setPaying] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const BADGE = {
    name: 'Worker Premium Badge',
    price: 2000,
    paystackAmount: 200000,
    perks: [
      '⭐ Priority placement — appear at the top of search results',
      '✓ Premium verified badge on your profile',
      '🔔 Access to premium job listings before basic workers',
      '💼 Higher employer trust score and visibility',
      '🎓 1 free advanced training module upgrade',
      '📊 Profile analytics — see how many employers viewed you',
    ]
  }

  const loadPaystack = () => new Promise((resolve) => {
    if (typeof window.PaystackPop !== 'undefined') { resolve(true); return }
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  const handlePay = async () => {
    if (!form.name || !form.email) { setError('Please confirm your name and email.'); return }
    setError(''); setPaying(true)

    const loaded = await loadPaystack()
    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY

    if (!loaded || !publicKey || publicKey.includes('xxxxx')) {
      // Dev mode simulation
      setTimeout(async () => {
        await fetch(`${API}/payments/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ reference: `DEV-${Date.now()}`, simulated: true })
        })
        setPaying(false)
        setSuccess(true)
      }, 1200)
      return
    }

    try {
      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: form.email,
        amount: BADGE.paystackAmount,
        currency: 'NGN',
        ref: `STAVERA-BADGE-${Date.now()}`,
        metadata: {
          custom_fields: [
            { display_name: 'Plan', variable_name: 'plan', value: 'Worker Premium Badge' },
            { display_name: 'Worker Name', variable_name: 'name', value: form.name },
          ]
        },
        callback: async (response) => {
          setPaying(false)
          // Verify on backend
          try {
            await fetch(`${API}/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ reference: response.reference })
            })
          } catch {}
          setSuccess(true)
        },
        onClose: () => setPaying(false)
      })
      handler.openIframe()
    } catch (err) {
      setPaying(false)
      setError('Payment could not open. Please try again.')
    }
  }

  if (user?.isPremium || success) return (
    <div className="wd-content fade-up">
      <div className="wd-upgrade-success">
        <span>🏆</span>
        <h2>You have Premium!</h2>
        <p>Your Premium Badge is active. You now appear at the top of employer searches and have access to all premium features.</p>
        <div className="wd-premium-active-perks">
          {BADGE.perks.map(p => <div key={p} className="wd-perk-done">{p}</div>)}
        </div>
      </div>
    </div>
  )

  return (
    <div className="wd-content fade-up">
      <div className="wd-section-title">
        <h2>⭐ Get Your Premium Badge</h2>
      </div>

      <div className="wd-upgrade-layout">
        {/* LEFT - Benefits */}
        <div className="wd-upgrade-benefits">
          <div className="wd-upgrade-badge-preview">
            <div className="wd-upgrade-av">{user?.fullName?.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
            <div className="wd-upgrade-av-info">
              <strong>{user?.fullName}</strong>
              <span>{user?.primarySkill}</span>
              <span className="wd-premium-tag">⭐ Premium Certified</span>
            </div>
          </div>

          <h3>What you get with Premium</h3>
          <div className="wd-upgrade-perks">
            {BADGE.perks.map(p => (
              <div key={p} className="wd-upgrade-perk">
                <span className="wd-perk-check">✓</span>
                <p>{p}</p>
              </div>
            ))}
          </div>

          <div className="wd-upgrade-stat-row">
            {[['3x','More profile views'],['2x','Faster placements'],['30%','Higher salary offers']].map(([num, label]) => (
              <div key={label} className="wd-upgrade-stat">
                <strong>{num}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT - Payment */}
        <div className="wd-upgrade-payment">
          <div className="wd-upgrade-price-card">
            <div className="wd-upgrade-price-label">One-time payment</div>
            <div className="wd-upgrade-price">₦2,000</div>
            <div className="wd-upgrade-price-sub">No monthly fees. No renewals. Pay once, keep forever.</div>
          </div>

          {error && <div className="wd-upgrade-error">⚠️ {error}</div>}

          <div className="wd-upgrade-form">
            <label>Your Full Name</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Your full name"
            />
            <label>Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="Receipt will be sent here"
            />
          </div>

          <button
            className="wd-upgrade-pay-btn"
            onClick={handlePay}
            disabled={paying}
          >
            {paying ? '⏳ Opening payment...' : '💳 Pay ₦2,000 — Get Premium Badge'}
          </button>

          <div className="wd-upgrade-security">
            <span>🔒</span>
            <p>Secured by Paystack · 256-bit SSL · Nigerian card, bank transfer, or USSD accepted</p>
          </div>
        </div>
      </div>
    </div>
  )
}
