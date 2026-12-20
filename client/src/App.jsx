import { useCallback, useEffect, useState } from 'react'
import {
  Activity as ActivityIcon, ArrowUpRight, Bell, CalendarDays, Check, ChevronRight,
  ClipboardList, GraduationCap, LayoutDashboard, LogOut, Menu, Plus, Search, Trash2,
  Users, X,
} from 'lucide-react'
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { api } from './lib/api'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, admin: false },
  { to: '/events', label: 'Events', icon: CalendarDays, admin: false },
  { to: '/registrations', label: 'My registrations', icon: ClipboardList, admin: false },
  { to: '/notices', label: 'Notices', icon: Bell, admin: false },
  { to: '/activities', label: 'Activities', icon: ActivityIcon, admin: false },
  { to: '/admin/students', label: 'Students', icon: Users, admin: true },
]

function Shell() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Link className="brand" to={user?.role === 'admin' ? '/admin' : '/'}><span className="brand-mark"><GraduationCap size={21} /></span><span>Campus<span className="brand-light">Connect</span></span></Link>
        <div className="sidebar-label">CAMPUS</div>
        <nav className="side-nav">
          {links.filter((item) => (!item.admin || user?.role === 'admin') && !(user?.role === 'admin' && item.to === '/registrations')).map(({ to, label, icon: Icon }) => {
            const destination = user?.role === 'admin' && to === '/' ? '/admin' : to
            return <NavLink key={to} to={destination} end={destination === '/' || destination === '/admin'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Events' && <ChevronRight className="nav-chevron" size={15} />}
            </NavLink>
          })}
          {user?.role === 'admin' && <div className="sidebar-label admin-label">MANAGE</div>}
          {user?.role === 'admin' && [
            ['/admin/events', 'Manage events', CalendarDays],
            ['/admin/notices', 'Manage notices', Bell],
            ['/admin/activities', 'Manage activities', ActivityIcon],
            ['/admin/registrations', 'Event registrations', ClipboardList],
          ].map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><GraduationCap size={18} /></span><strong>Campus life, connected.</strong><p>Stay in the loop with everything happening around you.</p></div>
          <button className="user-profile" onClick={logout}><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span className="user-details"><strong>{user?.name}</strong><small>{user?.role}</small></span><LogOut size={17} className="logout-icon" /></button>
        </div>
      </aside>
      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button><div className="breadcrumb">Campus <ChevronRight size={14} /> <span>Student portal</span></div><div className="topbar-right"><span className="online-dot" /> Campus portal <span className="topbar-divider" /><span className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase()}</span></div></header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function useResource(path) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const refresh = useCallback(async () => {
    setLoading(true)
    try { const { data } = await api.get(path); setItems(data.data); setError('') }
    catch (err) { setError(err.response?.data?.message || 'Could not load data.') }
    finally { setLoading(false) }
  }, [path])
  useEffect(() => {
    let active = true
    api.get(path)
      .then(({ data }) => { if (active) { setItems(data.data); setError('') } })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load data.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [path])
  return { items, loading, error, refresh }
}

function Loading({ error }) {
  if (error) return <div className="notice-box error-box">{error}</div>
  return <div className="loading-state"><span className="spinner" /> Loading campus updates...</div>
}

function Dashboard() {
  const { user } = useAuth()
  const { items: events, loading: eventsLoading } = useResource('/events')
  const { items: notices } = useResource('/notices')
  const { items: activities } = useResource('/activities')
  const { items: registrations } = useResource('/registrations/my')
  const counts = [
    { label: 'Upcoming events', value: events.filter((event) => new Date(event.date) >= new Date()).length, icon: CalendarDays, color: 'violet' },
    { label: 'Your registrations', value: registrations.length, icon: ClipboardList, color: 'mint' },
    { label: 'Campus notices', value: notices.length, icon: Bell, color: 'peach' },
    { label: 'Active activities', value: activities.length, icon: ActivityIcon, color: 'blue' },
  ]
  return <><PageHeading eyebrow="YOUR CAMPUS, AT A GLANCE" title={`Good to see you, ${user?.name?.split(' ')[0] || 'there'}.`} description="Here’s what’s happening across your campus today." action={<div className="date-pill"><CalendarDays size={16} /> {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>} />
    <section className="stats-grid">{counts.map(({ label, value, icon: Icon, color }) => <article className="stat-card" key={label}><span className={`stat-icon ${color}`}><Icon size={19} /></span><span className="stat-label">{label}</span><strong>{value}</strong><span className="stat-foot">Across your campus</span></article>)}</section>
    <section className="dashboard-grid"><div className="panel upcoming-panel"><div className="panel-heading"><div><h2>Coming up</h2><p>Events you won’t want to miss</p></div><Link className="text-link" to="/events">All events <ArrowUpRight size={15} /></Link></div>{eventsLoading ? <Loading /> : events.slice(0, 4).map((event) => <EventRow key={event._id} event={event} />)}{!eventsLoading && events.length === 0 && <Empty title="Nothing scheduled yet" text="New campus events will show up here." />}</div>
      <div className="panel notice-panel"><div className="panel-heading"><div><h2>Notice board</h2><p>The latest campus updates</p></div><Link className="icon-link" to="/notices" aria-label="See all notices"><ArrowUpRight size={17} /></Link></div>{notices.slice(0, 3).map((notice) => <article className="notice-preview" key={notice._id}><span className="notice-tag">{notice.category}</span><h3>{notice.title}</h3><p>{notice.content}</p><small>{new Date(notice.createdAt).toLocaleDateString()}</small></article>)}{notices.length === 0 && <Empty title="All quiet for now" text="Campus notices will appear here." />}</div></section>
    <section className="panel activity-strip"><div className="panel-heading"><div><h2>Find your community</h2><p>Explore activities and groups around campus</p></div><Link className="text-link" to="/activities">Explore activities <ArrowUpRight size={15} /></Link></div><div className="mini-cards">{activities.slice(0, 3).map((activity) => <div className="mini-card" key={activity._id}><span className="mini-icon"><ActivityIcon size={17} /></span><div><strong>{activity.title}</strong><small>{activity.coordinator} · {activity.schedule}</small></div></div>)}{activities.length === 0 && <p className="muted">Activities added by your campus will appear here.</p>}</div></section>
  </>
}

function HomeRoute() {
  const { user } = useAuth()
  return user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Dashboard />
}

function EventRow({ event, action }) {
  return <article className="event-row"><div className="event-date"><strong>{new Date(event.date).toLocaleDateString(undefined, { day: '2-digit' })}</strong><span>{new Date(event.date).toLocaleDateString(undefined, { month: 'short' })}</span></div><div className="event-info"><h3>{event.title}</h3><p><CalendarDays size={14} /> {new Date(event.date).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit', weekday: 'short' })}<span className="event-dot">·</span>{event.venue}</p></div><span className="event-capacity">{event.registeredCount || 0}/{event.capacity} spots</span>{action}</article>
}

function Empty({ title, text }) { return <div className="empty-state"><span className="empty-mark"><Search size={19} /></span><strong>{title}</strong><p>{text}</p></div> }

function EventsPage() {
  const { items, loading, error, refresh } = useResource('/events')
  const { user } = useAuth()
  const { items: registrations, refresh: refreshRegistrations } = useResource('/registrations/my')
  const [message, setMessage] = useState('')
  async function register(event) {
    try { await api.post('/registrations', { event: event._id }); setMessage(`You’re registered for ${event.title}.`); refresh(); refreshRegistrations() }
    catch (err) { setMessage(err.response?.data?.message || 'Could not register for this event.') }
  }
  async function cancel(registration) {
    try { await api.patch(`/registrations/${registration._id}/cancel`); setMessage('Your registration has been cancelled.'); refreshRegistrations(); refresh() }
    catch (err) { setMessage(err.response?.data?.message || 'Could not cancel registration.') }
  }
  return <><PageHeading eyebrow="CAMPUS CALENDAR" title="Events" description="Discover what’s happening and save your spot." />{message && <div className="notice-box success-box">{message}<button aria-label="Dismiss" onClick={() => setMessage('')}><X size={15} /></button></div>}
    {loading || error ? <Loading error={error} /> : <div className="event-list">{items.map((event) => { const registration = registrations.find((item) => item.event?._id === event._id && item.status === 'registered'); const full = (event.registeredCount || 0) >= event.capacity; return <div className="event-card" key={event._id}><EventRow event={event} action={user?.role === 'student' && (registration ? <button className="button button-muted" onClick={() => cancel(registration)}>Cancel spot</button> : <button className="button button-primary" disabled={full || new Date(event.date) < new Date()} onClick={() => register(event)}>{full ? 'Full' : 'Register'}</button>)} /><p className="event-description">{event.description}</p></div> })}{items.length === 0 && <Empty title="No events listed" text="Check back soon for upcoming events." />}</div>}
  </>
}

function RegistrationsPage() {
  const { items, loading, error, refresh } = useResource('/registrations/my')
  const [message, setMessage] = useState('')
  async function cancel(id) { try { await api.patch(`/registrations/${id}/cancel`); setMessage('Registration cancelled.'); refresh() } catch (err) { setMessage(err.response?.data?.message || 'Could not cancel.') } }
  return <><PageHeading eyebrow="YOUR PLANS" title="My registrations" description="Events you’ve saved a place for." />{message && <div className="notice-box success-box">{message}</div>}{loading || error ? <Loading error={error} /> : <div className="panel">{items.filter((item) => item.status === 'registered').map((item) => <EventRow key={item._id} event={item.event} action={<button className="button button-muted" onClick={() => cancel(item._id)}>Cancel</button>} />)}{items.filter((item) => item.status === 'registered').length === 0 && <Empty title="No registrations yet" text="Browse campus events and register to reserve your spot." />}</div>}</>
}

function NoticePage() {
  const { items, loading, error } = useResource('/notices')
  return <><PageHeading eyebrow="CAMPUS BULLETIN" title="Notices" description="Important updates and announcements from your campus." />{loading || error ? <Loading error={error} /> : <div className="content-grid">{items.map((notice) => <article className="content-card" key={notice._id}><span className="notice-tag">{notice.category}</span><h2>{notice.title}</h2><p>{notice.content}</p><div className="content-meta">Posted {new Date(notice.createdAt).toLocaleDateString()}{notice.publishedBy?.name && ` · ${notice.publishedBy.name}`}</div></article>)}{items.length === 0 && <Empty title="No notices yet" text="There are no campus announcements at the moment." />}</div>}</>
}

function ActivitiesPage() {
  const { items, loading, error } = useResource('/activities')
  return <><PageHeading eyebrow="CAMPUS COMMUNITY" title="Activities" description="Find a group, try something new, and meet your people." />{loading || error ? <Loading error={error} /> : <div className="content-grid">{items.map((activity) => <article className="content-card activity-card" key={activity._id}><span className="activity-badge"><ActivityIcon size={19} /></span><h2>{activity.title}</h2><p>{activity.description}</p><div className="content-meta">{activity.coordinator} <span>·</span> {activity.schedule}</div></article>)}{items.length === 0 && <Empty title="No activities listed" text="Campus groups and activities will show up here." />}</div>}</>
}

const blankForms = {
  events: { title: '', description: '', date: '', venue: '', capacity: '30' },
  notices: { title: '', content: '', category: 'General' },
  activities: { title: '', description: '', coordinator: '', schedule: '' },
}
const configs = {
  events: { title: 'Events', noun: 'event', path: '/events', fields: [['title', 'Title', 'text'], ['description', 'Description', 'textarea'], ['date', 'Date and time', 'datetime-local'], ['venue', 'Venue', 'text'], ['capacity', 'Capacity', 'number']] },
  notices: { title: 'Notices', noun: 'notice', path: '/notices', fields: [['title', 'Title', 'text'], ['category', 'Category', 'text'], ['content', 'Notice content', 'textarea']] },
  activities: { title: 'Activities', noun: 'activity', path: '/activities', fields: [['title', 'Title', 'text'], ['description', 'Description', 'textarea'], ['coordinator', 'Coordinator', 'text'], ['schedule', 'Schedule', 'text']] },
}

function AdminResource({ type }) {
  const config = configs[type]
  const { items, loading, error, refresh } = useResource(config.path)
  const [form, setForm] = useState(blankForms[type])
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  function startEdit(item) {
    setEditing(item._id)
    setForm(Object.fromEntries(config.fields.map(([key]) => [key, key === 'date' ? new Date(item[key]).toISOString().slice(0, 16) : item[key]])))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function reset() { setForm(blankForms[type]); setEditing(null) }
  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setMessage('')
    const body = { ...form }
    if (type === 'events') body.capacity = Number(body.capacity)
    if (type === 'events') body.date = new Date(body.date).toISOString()
    try { if (editing) await api.put(`${config.path}/${editing}`, body); else await api.post(config.path, body); setMessage(`${config.noun[0].toUpperCase()}${config.noun.slice(1)} ${editing ? 'updated' : 'created'}.`); reset(); refresh() }
    catch (err) { setMessage(err.response?.data?.message || `Could not save ${config.noun}.`) }
    finally { setSubmitting(false) }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return
    try { await api.delete(`${config.path}/${item._id}`); setMessage(`${config.noun[0].toUpperCase()}${config.noun.slice(1)} deleted.`); refresh() }
    catch (err) { setMessage(err.response?.data?.message || `Could not delete ${config.noun}.`) }
  }
  return <><PageHeading eyebrow="ADMINISTRATION" title={`Manage ${config.title.toLowerCase()}`} description={`Create and maintain campus ${config.title.toLowerCase()}.`} action={<span className="admin-chip">ADMIN CONSOLE</span>} />{message && <div className={`notice-box ${message.startsWith('Could not') ? 'error-box' : 'success-box'}`}>{message}</div>}
    <div className="admin-layout"><form className="panel admin-form" onSubmit={submit}><div className="panel-heading"><div><h2>{editing ? `Edit ${config.noun}` : `New ${config.noun}`}</h2><p>Fill in the details below</p></div>{editing && <button type="button" className="icon-link" onClick={reset} aria-label="Close edit form"><X size={17} /></button>}</div>{config.fields.map(([key, label, type]) => <label className="field" key={key}>{label}{type === 'textarea' ? <textarea required value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} rows="4" /> : <input required type={type} min={type === 'number' ? 1 : undefined} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />}</label>)}<button className="button button-primary form-submit" disabled={submitting}>{submitting ? 'Saving...' : <>{editing ? 'Save changes' : 'Create'} <Plus size={16} /></>}</button></form>
      <div className="panel admin-list"><div className="panel-heading"><div><h2>Published {config.title.toLowerCase()}</h2><p>{items.length} {config.noun}{items.length === 1 ? '' : 's'} in your campus</p></div></div>{loading || error ? <Loading error={error} /> : items.map((item) => <div className="admin-item" key={item._id}><div><strong>{item.title}</strong><small>{type === 'events' ? `${new Date(item.date).toLocaleDateString()} · ${item.venue}` : type === 'notices' ? item.category : `${item.coordinator} · ${item.schedule}`}</small></div><button className="icon-link" title="Edit" onClick={() => startEdit(item)}><span className="edit-mark">Edit</span></button><button className="icon-link danger-link" title="Delete" onClick={() => remove(item)}><Trash2 size={16} /></button></div>)}{!loading && !error && items.length === 0 && <Empty title={`No ${config.title.toLowerCase()} yet`} text={`Create the first ${config.noun} using this form.`} />}</div></div>
  </>
}

function AdminDashboard() {
  const events = useResource('/events')
  const notices = useResource('/notices')
  const activities = useResource('/activities')
  const students = useResource('/registrations/students')
  return <><PageHeading eyebrow="ADMINISTRATION" title="Campus overview" description="A quick look at what’s happening across your community." action={<span className="admin-chip">ADMIN CONSOLE</span>} /><section className="stats-grid">{[{ label: 'Campus events', value: events.items.length, icon: CalendarDays }, { label: 'Active notices', value: notices.items.length, icon: Bell }, { label: 'Activities', value: activities.items.length, icon: ActivityIcon }, { label: 'Students', value: students.items.length, icon: Users }].map(({ label, value, icon: Icon }, index) => <article className="stat-card" key={label}><span className={`stat-icon ${['violet', 'mint', 'peach', 'blue'][index]}`}><Icon size={19} /></span><span className="stat-label">{label}</span><strong>{value}</strong><span className="stat-foot">In your campus</span></article>)}</section><section className="panel activity-strip"><div className="panel-heading"><div><h2>Manage campus</h2><p>Keep students up to date and connected.</p></div></div><div className="quick-links">{[['/admin/events', 'Manage events', CalendarDays], ['/admin/notices', 'Publish a notice', Bell], ['/admin/activities', 'Manage activities', ActivityIcon], ['/admin/registrations', 'View registrations', ClipboardList]].map(([to, label, Icon]) => <Link className="quick-link" to={to} key={to}><Icon size={19} /><span>{label}</span><ArrowUpRight size={15} /></Link>)}</div></section></>
}

function EventRegistrations() {
  const { items: events, loading, error } = useResource('/events')
  const [selected, setSelected] = useState('')
  const [registrations, setRegistrations] = useState([])
  const [requestError, setRequestError] = useState('')
  useEffect(() => { if (!selected) return; api.get(`/registrations/event/${selected}`).then(({ data }) => { setRegistrations(data.data); setRequestError('') }).catch((err) => setRequestError(err.response?.data?.message || 'Could not load registrations.')) }, [selected])
  return <><PageHeading eyebrow="ADMINISTRATION" title="Event registrations" description="Choose an event to see its attendee list." />{loading || error ? <Loading error={error} /> : <div className="panel table-panel"><label className="field select-field">Select event<select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Choose an event</option>{events.map((event) => <option value={event._id} key={event._id}>{event.title}</option>)}</select></label>{requestError && <div className="notice-box error-box">{requestError}</div>}{selected && <div className="table-scroll"><table><thead><tr><th>Student</th><th>Email</th><th>Department</th><th>Roll number</th><th>Status</th></tr></thead><tbody>{registrations.map((item) => <tr key={item._id}><td>{item.student?.name}</td><td>{item.student?.email}</td><td>{item.student?.department || '—'}</td><td>{item.student?.rollNumber || '—'}</td><td><span className={`status-pill ${item.status}`}>{item.status}</span></td></tr>)}</tbody></table>{registrations.length === 0 && <Empty title="No sign-ups yet" text="There are no registrations for this event." />}</div>}</div>}</>
}

function StudentsPage() {
  const { items: students, loading, error } = useResource('/registrations/students')
  return <><PageHeading eyebrow="ADMINISTRATION" title="Students" description="Student directory for your campus." />{loading || error ? <Loading error={error} /> : <div className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Roll number</th></tr></thead><tbody>{students.map((student) => <tr key={student._id}><td>{student.name}</td><td>{student.email}</td><td>{student.department || '—'}</td><td>{student.rollNumber || '—'}</td></tr>)}</tbody></table></div>{students.length === 0 && <Empty title="No student accounts yet" text="New student accounts will appear here." />}</div>}</>
}

function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [registering, setRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', rollNumber: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true)
    try { const signedInUser = await login(form, registering); navigate(signedInUser.role === 'admin' ? '/admin' : '/') }
    catch (err) { setError(err.response?.data?.message || 'Unable to sign in. Please try again.') }
    finally { setBusy(false) }
  }
  return <div className="auth-page"><div className="auth-aside"><Link className="brand auth-brand" to="/"><span className="brand-mark"><GraduationCap size={21} /></span><span>Campus<span className="brand-light">Connect</span></span></Link><div className="auth-quote"><span className="eyebrow">YOUR CAMPUS, CLOSER</span><h1>Make campus<br />feel like <em>community.</em></h1><p>One place to find events, meet your people, and keep up with campus life.</p><div className="quote-bottom"><span className="quote-dots"><i /><i /><i /></span><span>Made for campus life</span></div></div><div className="auth-aside-footer">A little more connected, every day.</div></div><main className="auth-main"><div className="auth-form-wrap"><span className="auth-mobile-brand"><GraduationCap size={20} /> CampusConnect</span><div className="eyebrow">{registering ? 'JOIN YOUR CAMPUS' : 'WELCOME BACK'}</div><h2>{registering ? 'Create your account' : 'Sign in to your campus'}</h2><p className="auth-intro">{registering ? 'Get connected to your campus community.' : 'Your campus community is right where you left it.'}</p>{error && <div className="notice-box error-box">{error}</div>}<form className="auth-form" onSubmit={submit}>{registering && <label className="field">Full name<input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}<label className="field">Campus email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label className="field">Password<input required type="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>{registering && <div className="auth-optional"><label className="field">Department <span>(optional)</span><input value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} /></label><label className="field">Roll number <span>(optional)</span><input value={form.rollNumber} onChange={(event) => setForm({ ...form, rollNumber: event.target.value })} /></label></div>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait...' : registering ? 'Create account' : 'Sign in'} <ArrowUpRight size={16} /></button></form><p className="auth-switch">{registering ? 'Already have an account?' : 'New to CampusConnect?'} <button onClick={() => { setRegistering(!registering); setError('') }}>{registering ? 'Sign in' : 'Create an account'}</button></p><div className="auth-safe"><Check size={14} /> Your campus account is private and secure.</div></div></main></div>
}

function Portal() {
  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<Navigate to="/login" replace />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<Shell />}>
        <Route index element={<HomeRoute />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="registrations" element={<RegistrationsPage />} />
        <Route path="notices" element={<NoticePage />} />
        <Route path="activities" element={<ActivitiesPage />} />
      </Route>
    </Route>
    <Route element={<ProtectedRoute roles={['admin']} />}>
      <Route path="admin" element={<Shell />}>
        <Route index element={<AdminDashboard />} />
        <Route path="events" element={<AdminResource type="events" />} />
        <Route path="notices" element={<AdminResource type="notices" />} />
        <Route path="activities" element={<AdminResource type="activities" />} />
        <Route path="registrations" element={<EventRegistrations />} />
        <Route path="students" element={<StudentsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}

export default function App() { return <AuthProvider><Portal /></AuthProvider> }
