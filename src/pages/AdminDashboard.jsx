import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, CalendarDays, Heart, ShieldCheck, Stethoscope, Users } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import Stat from '../components/Stat'
import {
  createPromotion,
  listContactMessages,
  listAppointments,
  listPromotions,
  listUsers,
  setPromotionActive,
  updateUserStatus,
} from '../data/firestore'

const pageTitles = {
  home: 'Admin overview',
  mothers: 'Mother accounts',
  doctors: 'Doctor verification',
  admins: 'Administrator accounts',
  appointments: 'Appointments',
  records: 'Support inbox & privacy',
  promotions: 'Promotions',
  reports: 'Platform reports',
  settings: 'Platform settings',
}

function displayDate(value) {
  if (!value) return 'Date not set'
  const date = typeof value?.toDate === 'function'
    ? value.toDate()
    : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleDateString()
}

export default function AdminDashboard({ user, section }) {
  const [users, setUsers] = useState([])
  const [appointments, setAppointments] = useState([])
  const [promotions, setPromotions] = useState([])
  const [contactMessages, setContactMessages] = useState([])
  const [titleInput, setTitleInput] = useState('')
  const [descriptionInput, setDescriptionInput] = useState('')
  const [endDateInput, setEndDateInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    async function loadSectionData() {
      try {
        if (section === 'home' || section === 'reports') {
          const [userRows, appointmentRows, activePromotions] = await Promise.all([
            listUsers(),
            listAppointments(user.uid, 'admin'),
            listPromotions(),
          ])
          if (active) {
            setUsers(userRows)
            setAppointments(appointmentRows)
            setPromotions(activePromotions)
          }
        } else if (['mothers', 'doctors', 'admins'].includes(section)) {
          const role = section === 'mothers' ? 'mother' : section === 'doctors' ? 'doctor' : 'admin'
          const result = await listUsers(role)
          if (active) setUsers(result)
        } else if (section === 'appointments') {
          const result = await listAppointments(user.uid, 'admin')
          if (active) setAppointments(result)
        } else if (section === 'promotions') {
          const result = await listPromotions(true)
          if (active) setPromotions(result)
        } else if (section === 'records') {
          const result = await listContactMessages()
          if (active) setContactMessages(result)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load platform data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSectionData()
    return () => { active = false }
  }, [section, user.uid, refreshKey])

  async function setAccountStatus(account, status) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateUserStatus(account.uid, status)
      setNotice(`${account.name}'s account status was updated.`)
      setRefreshKey((key) => key + 1)
    } catch (updateError) {
      setError(updateError.message || 'Unable to update this provider.')
    } finally {
      setBusy(false)
    }
  }

  async function submitPromotion(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await createPromotion({
        title: titleInput,
        description: descriptionInput,
        endDate: endDateInput,
      })
      setTitleInput('')
      setDescriptionInput('')
      setEndDateInput('')
      setNotice('Promotion published.')
      setRefreshKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message || 'Unable to publish this promotion.')
    } finally {
      setBusy(false)
    }
  }

  async function togglePromotion(promotion) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await setPromotionActive(promotion.id, !promotion.active)
      setNotice(`Promotion ${promotion.active ? 'paused' : 'activated'}.`)
      setRefreshKey((key) => key + 1)
    } catch (updateError) {
      setError(updateError.message || 'Unable to update this promotion.')
    } finally {
      setBusy(false)
    }
  }

  const mothers = users.filter((entry) => entry.role === 'mother')
  const doctors = users.filter((entry) => entry.role === 'doctor')
  const adminAccounts = users.filter((entry) => entry.role === 'admin')
  const title = pageTitles[section] || pageTitles.home

  return (
    <>
      <PageHeading
        title={title}
        sub="Manage accounts and platform services. Clinical records are not visible to administrators."
        action={<span className="pill online"><ShieldCheck size={14} /> Administrator</span>}
      />
      {error && <div className="notice mb-4" role="alert">{error}</div>}
      {notice && <div className="mb-4 rounded-xl bg-[#e6f4e9] p-3 text-sm text-[#376b46]" role="status">{notice}</div>}
      {loading ? (
        <p className="muted py-8">Loading platform data…</p>
      ) : (
        <>
          {section === 'home' && (
            <>
              <div className="stats">
                <Stat label="Mother accounts" value={mothers.length} note="Registered profiles" icon={<Heart size={18} />} />
                <Stat label="Doctor accounts" value={doctors.length} note="Includes pending verification" icon={<Stethoscope size={18} />} />
                <Stat label="Appointment requests" value={appointments.length} note="Stored in Firestore" icon={<CalendarDays size={18} />} />
                <Stat label="Active promotions" value={promotions.filter((item) => item.active).length} note="Currently published" icon={<Activity size={18} />} />
              </div>
              <div className="dash-grid">
                <div className="panel">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="mb-0">Doctor verification</h3>
                    <Link className="text-link" to="/admin/doctors">View all <span aria-hidden="true">→</span></Link>
                  </div>
                  {doctors.filter((doctor) => doctor.status === 'pending-verification').length === 0 ? (
                    <p className="empty">No doctor profiles are waiting for verification.</p>
                  ) : doctors.filter((doctor) => doctor.status === 'pending-verification').map((doctor) => (
                    <div className="list-row" key={doctor.uid}>
                      <div><strong>{doctor.name}</strong><div className="muted">{doctor.specialization || 'Specialization not provided'}</div></div>
                      <button className="btn btn-primary btn-small" disabled={busy} onClick={() => setAccountStatus(doctor, 'approved')} type="button">Approve</button>
                    </div>
                  ))}
                </div>
                <div className="panel">
                  <h3>Administrator access requests</h3>
                  {adminAccounts.filter((account) => account.status === 'pending-verification').length === 0 ? (
                    <p className="empty">No administrator requests are waiting for approval.</p>
                  ) : adminAccounts.filter((account) => account.status === 'pending-verification').map((account) => (
                    <div className="list-row" key={account.uid}>
                      <div><strong>{account.name}</strong><div className="muted">{account.email}</div></div>
                      <button className="btn btn-primary btn-small" disabled={busy} onClick={() => setAccountStatus(account, 'active')} type="button">Approve</button>
                    </div>
                  ))}
                  <h3 className="mt-5">Platform privacy</h3>
                  <p className="muted">Private mother notes are visible only to their owner. Administrators can manage accounts and provider verification but cannot read private notes.</p>
                </div>
              </div>
            </>
          )}

          {section === 'mothers' && (
            <div className="panel">
              <h3>Registered mothers</h3>
              {mothers.length === 0 ? <p className="empty">No mother accounts have been registered.</p> : mothers.map((mother) => (
                <div className="list-row" key={mother.uid}>
                  <div><strong>{mother.name}</strong><div className="muted">{mother.email}</div></div>
                  <span className={`pill ${mother.status === 'active' ? 'online' : ''}`}>{mother.status}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'doctors' && (
            <div className="panel">
              <h3>Provider verification</h3>
              {doctors.length === 0 ? <p className="empty">No doctor accounts have been registered.</p> : doctors.map((doctor) => (
                <div className="list-row" key={doctor.uid}>
                  <div><strong>{doctor.name}</strong><div className="muted">{doctor.email} · {doctor.specialization || 'Specialization not provided'}</div></div>
                  <span className="pill">{doctor.status}</span>
                  {doctor.status === 'pending-verification' && <button className="btn btn-primary btn-small" disabled={busy} onClick={() => setAccountStatus(doctor, 'approved')} type="button">Approve</button>}
                  {doctor.status === 'approved' && <button className="btn btn-light btn-small" disabled={busy} onClick={() => setAccountStatus(doctor, 'suspended')} type="button">Suspend</button>}
                  {doctor.status === 'suspended' && <button className="btn btn-light btn-small" disabled={busy} onClick={() => setAccountStatus(doctor, 'approved')} type="button">Restore</button>}
                </div>
              ))}
            </div>
          )}

          {section === 'admins' && (
            <div className="panel">
              <h3>Administrator access</h3>
              <p className="muted mb-4">New administrator registrations remain locked until an active administrator approves them.</p>
              {adminAccounts.length === 0 ? <p className="empty">No administrator accounts have been registered.</p> : adminAccounts.map((account) => (
                <div className="list-row" key={account.uid}>
                  <div><strong>{account.name}</strong><div className="muted">{account.email}</div></div>
                  <span className="pill">{account.status}</span>
                  {account.status === 'pending-verification' && <button className="btn btn-primary btn-small" disabled={busy} onClick={() => setAccountStatus(account, 'active')} type="button">Approve</button>}
                  {account.status === 'active' && account.uid !== user.uid && <button className="btn btn-light btn-small" disabled={busy} onClick={() => setAccountStatus(account, 'suspended')} type="button">Suspend</button>}
                  {account.status === 'suspended' && <button className="btn btn-light btn-small" disabled={busy} onClick={() => setAccountStatus(account, 'active')} type="button">Restore</button>}
                </div>
              ))}
            </div>
          )}

          {section === 'appointments' && (
            <div className="panel">
              <h3>Appointment requests</h3>
              {appointments.length === 0 ? <p className="empty">No appointment requests have been submitted.</p> : appointments.map((appointment) => (
                <div className="list-row" key={appointment.id}>
                  <div><strong>{appointment.motherName} → {appointment.doctorName}</strong><div className="muted">{appointment.appointmentType} · {displayDate(appointment.preferredDate)}</div></div>
                  <span className="pill">{appointment.status}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'promotions' && (
            <>
              <div className="panel">
                <h3>Publish a promotion</h3>
                <form onSubmit={submitPromotion}>
                  <div className="form-field"><label htmlFor="promotion-title">Title</label><input id="promotion-title" value={titleInput} maxLength={120} onChange={(event) => setTitleInput(event.target.value)} required /></div>
                  <div className="form-field"><label htmlFor="promotion-description">Description</label><textarea id="promotion-description" value={descriptionInput} maxLength={2000} onChange={(event) => setDescriptionInput(event.target.value)} required /></div>
                  <div className="form-field"><label htmlFor="promotion-end-date">End date (optional)</label><input id="promotion-end-date" type="date" value={endDateInput} onChange={(event) => setEndDateInput(event.target.value)} /></div>
                  <button className="btn btn-primary" disabled={busy} type="submit">Publish promotion</button>
                </form>
              </div>
              <div className="panel mt-5">
                <h3>Published promotions</h3>
                {promotions.length === 0 ? <p className="empty">No promotions have been created.</p> : promotions.map((promotion) => (
                  <div className="list-row" key={promotion.id}>
                    <div><strong>{promotion.title}</strong><div className="muted">{promotion.description}</div></div>
                    <div className="flex items-center gap-2"><span className="pill">{promotion.active ? 'Active' : 'Paused'}</span><button className="btn btn-light btn-small" disabled={busy} onClick={() => togglePromotion(promotion)} type="button">{promotion.active ? 'Pause' : 'Activate'}</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'reports' && (
            <div className="panel">
              <h3>Platform totals</h3>
              <div className="list-row"><span><Users size={15} /> Mother accounts</span><strong>{mothers.length}</strong></div>
              <div className="list-row"><span><Stethoscope size={15} /> Doctor accounts</span><strong>{doctors.length}</strong></div>
              <div className="list-row"><span><CalendarDays size={15} /> Appointment requests</span><strong>{appointments.length}</strong></div>
              <p className="muted mt-4">Counts are read from the current Firebase project.</p>
            </div>
          )}

          {section === 'records' && (
            <div className="panel">
              <h3>Privacy &amp; support inbox</h3>
              <p className="muted">Private mother notes are visible only to their owner. Administrators cannot browse them. Firestore rules enforce this restriction.</p>
              <h3 className="mt-6">Contact messages</h3>
              {contactMessages.length === 0 ? (
                <p className="empty">No public contact messages have been received.</p>
              ) : contactMessages.map((message) => (
                <div className="list-row" key={message.id}>
                  <div>
                    <strong>{message.name}</strong>
                    <div className="muted">{message.email}</div>
                    <p className="muted mt-2">{message.message}</p>
                  </div>
                  <small className="text-[#7b8780]">{displayDate(message.createdAt)}</small>
                </div>
              ))}
            </div>
          )}

          {section === 'settings' && (
            <div className="panel">
              <h3>Platform security</h3>
              <p className="muted">Authentication and role permissions are enforced by Firebase Authentication and firestore.rules. Review deployed rules before inviting users.</p>
            </div>
          )}
        </>
      )}
    </>
  )
}
