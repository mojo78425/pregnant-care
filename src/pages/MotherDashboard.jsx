import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bell, CalendarDays, FileText, Heart, MessageCircle, UserRound } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import Stat from '../components/Stat'
import {
  createHealthRecord,
  deleteHealthRecord,
  getMotherPrivateProfile,
  listAppointments,
  listApprovedDoctors,
  listCarePlans,
  listHealthRecords,
  listMessages,
  listPromotions,
  markMessagesRead,
  requestAppointment,
  sendMessage,
  updateProfile,
  updateMotherPrivateProfile,
  updateAppointmentStatus,
} from '../data/firestore'

const pageTitles = {
  home: 'Mother dashboard',
  tracker: 'Pregnancy tracker',
  doctors: 'Find a doctor',
  appointments: 'Appointments',
  messages: 'Messages',
  routine: 'Daily care routine',
  records: 'Health records',
  tips: 'Pregnancy health information',
  promotions: 'Healthcare promotions',
  profile: 'My profile',
}

function displayDate(value) {
  if (!value) return 'Date not set'
  const date = typeof value?.toDate === 'function'
    ? value.toDate()
    : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleDateString()
}

function EmptyState({ children }) {
  return <p className="empty">{children}</p>
}

export default function MotherDashboard({ user, section }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [profile, setProfile] = useState(user)
  const [dueDate, setDueDate] = useState('')
  const [appointments, setAppointments] = useState([])
  const [carePlans, setCarePlans] = useState([])
  const [doctors, setDoctors] = useState([])
  const [messages, setMessages] = useState([])
  const [records, setRecords] = useState([])
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedDoctor, setSelectedDoctor] = useState(searchParams.get('doctor') || '')
  const [preferredDate, setPreferredDate] = useState('')
  const [appointmentType, setAppointmentType] = useState('')
  const [messageText, setMessageText] = useState('')
  const [recordTitle, setRecordTitle] = useState('')
  const [recordNotes, setRecordNotes] = useState('')

  useEffect(() => {
    const doctorFromUrl = searchParams.get('doctor') || ''
    setSelectedDoctor(doctorFromUrl)
  }, [searchParams])

  function chooseDoctor(doctorUid) {
    setSelectedDoctor(doctorUid)
    setSearchParams(doctorUid ? { doctor: doctorUid } : {})
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    async function loadSectionData() {
      try {
        if (['home', 'tracker', 'profile'].includes(section)) {
          const result = await getMotherPrivateProfile(user.uid)
          if (active) {
            setDueDate(result.dueDate || '')
            setProfile((current) => ({
              ...current,
              dueDate: result.dueDate || '',
            }))
          }
        }
        if (section === 'home' || section === 'appointments') {
          const result = await listAppointments(user.uid, 'mother')
          if (active) setAppointments(result)
        }
        if (section === 'home' || section === 'routine') {
          const result = await listCarePlans(user.uid, 'mother')
          if (active) setCarePlans(result)
        }
        if (['doctors', 'appointments', 'messages'].includes(section)) {
          const result = await listApprovedDoctors()
          if (active) setDoctors(result)
        }
        if (section === 'home' || section === 'messages') {
          const result = await listMessages(user.uid)
          if (section === 'messages') await markMessagesRead(result, user.uid)
          if (active) {
            setMessages(section === 'messages'
              ? result.map((message) => message.recipientUid === user.uid ? { ...message, readAt: true } : message)
              : result)
          }
        }
        if (section === 'records') {
          const result = await listHealthRecords(user.uid)
          if (active) setRecords(result)
        }
        if (section === 'promotions') {
          const result = await listPromotions()
          if (active) setPromotions(result)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load your information.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSectionData()
    return () => { active = false }
  }, [section, user.uid, refreshKey])

  async function saveMotherProfile(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const name = profile.name.trim()
      if (!name) throw new Error('Enter your name before saving your profile.')
      await Promise.all([
        updateProfile(user.uid, { name }),
        updateMotherPrivateProfile(user.uid, { dueDate }),
      ])
      setProfile((current) => ({ ...current, name, dueDate }))
      setNotice('Your profile and pregnancy details were saved.')
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your profile.')
    } finally {
      setBusy(false)
    }
  }

  async function saveDueDate(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateMotherPrivateProfile(user.uid, { dueDate })
      setNotice('Pregnancy tracker saved privately.')
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your due date.')
    } finally {
      setBusy(false)
    }
  }

  async function submitAppointment(event) {
    event.preventDefault()
    const doctor = doctors.find((entry) => entry.uid === selectedDoctor)
    if (!doctor) {
      setError('Choose an approved doctor before requesting an appointment.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await requestAppointment({
        motherUid: user.uid,
        motherName: profile.name,
        doctorUid: doctor.uid,
        doctorName: doctor.name,
        appointmentType,
        preferredDate,
      })
      setPreferredDate('')
      setAppointmentType('')
      setNotice('Appointment request sent.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(requestError.message || 'Unable to request this appointment.')
    } finally {
      setBusy(false)
    }
  }

  async function submitMessage(event) {
    event.preventDefault()
    if (!selectedDoctor || !messageText.trim()) {
      setError('Choose a doctor and enter a message.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await sendMessage({
        senderUid: user.uid,
        senderName: profile.name,
        recipientUid: selectedDoctor,
        text: messageText,
      })
      setMessageText('')
      setNotice('Message sent.')
      setRefreshKey((key) => key + 1)
    } catch (sendError) {
      setError(sendError.message || 'Unable to send your message.')
    } finally {
      setBusy(false)
    }
  }

  async function submitRecord(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await createHealthRecord({ uid: user.uid, title: recordTitle, notes: recordNotes })
      setRecordTitle('')
      setRecordNotes('')
      setNotice('Your private note was saved.')
      setRefreshKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save this note.')
    } finally {
      setBusy(false)
    }
  }

  async function removeRecord(recordId) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await deleteHealthRecord(recordId)
      setNotice('Private note deleted.')
      setRefreshKey((key) => key + 1)
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this record.')
    } finally {
      setBusy(false)
    }
  }

  async function cancelAppointment(appointmentId) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateAppointmentStatus(appointmentId, 'cancelled')
      setNotice('Appointment request cancelled.')
      setRefreshKey((key) => key + 1)
    } catch (cancelError) {
      setError(cancelError.message || 'Unable to cancel this appointment.')
    } finally {
      setBusy(false)
    }
  }

  const activeAppointments = appointments.filter((appointment) => !['cancelled', 'declined', 'completed'].includes(appointment.status))
  const unreadMessages = messages.filter((message) => message.recipientUid === user.uid && !message.readAt).length
  const title = pageTitles[section] || pageTitles.home

  return (
    <>
      <PageHeading
        title={title}
        sub={`Welcome, ${profile.name}. Your account information is private to you and your care team.`}
        action={<span className="pill"><UserRound size={14} /> Mother account</span>}
      />
      {error && <div className="notice mb-4" role="alert">{error}</div>}
      {notice && <div className="mb-4 rounded-xl bg-[#e6f4e9] p-3 text-sm text-[#376b46]" role="status">{notice}</div>}
      {loading ? (
        <p className="muted py-8">Loading your information…</p>
      ) : (
        <>
          {section === 'home' && (
            <>
              <div className="pregnancy-banner">
                <div>
                  <span className="eyebrow">Pregnancy tracker</span>
                  <h2>{profile.dueDate ? `Due ${displayDate(profile.dueDate)}` : 'Add your estimated due date'}</h2>
                  <p className="muted">Confirm pregnancy dates with your maternity care provider.</p>
                  <Link className="btn btn-light btn-small mt-3" to="/mother/tracker">Update tracker</Link>
                </div>
                <Heart className="text-[#c96e93]" size={42} />
              </div>
              <div className="stats">
                <Stat label="Due date" value={profile.dueDate ? displayDate(profile.dueDate) : 'Not set'} note="From your tracker" icon={<CalendarDays size={18} />} />
                <Stat label="Upcoming appointments" value={activeAppointments.length} note="Your active requests" icon={<CalendarDays size={18} />} />
                <Stat label="Unread messages" value={unreadMessages} note="Care team conversations" icon={<MessageCircle size={18} />} />
                <Stat label="Care team" value={new Set(activeAppointments.map((appointment) => appointment.doctorUid)).size} note="From your appointments" icon={<Heart size={18} />} />
              </div>
              <div className="panel">
                <h3>Your appointments</h3>
                {appointments.length === 0 ? (
                  <EmptyState>No appointment requests yet. You can request one from the doctor directory.</EmptyState>
                ) : appointments.map((appointment) => (
                  <div className="list-row" key={appointment.id}>
                    <div><strong>{appointment.appointmentType}</strong><div className="muted">With {appointment.doctorName} · {displayDate(appointment.preferredDate)}</div></div>
                    <span className="pill">{appointment.status}</span>
                  </div>
                ))}
              </div>
              <div className="panel mt-5">
                <h3>Care plans from your doctor</h3>
                {carePlans.length === 0 ? <EmptyState>No care plans have been shared with you.</EmptyState> : carePlans.map((plan) => (
                  <article className="list-row items-start" key={plan.id}>
                    <div><strong>{plan.title}</strong><p className="muted">{plan.notes}</p></div>
                  </article>
                ))}
              </div>
            </>
          )}

          {section === 'tracker' && (
            <div className="panel">
              <h3>Pregnancy dates</h3>
              <p className="muted mb-4">This date is saved to your private account profile.</p>
              <form onSubmit={saveDueDate}>
                <div className="form-field">
                  <label htmlFor="due-date">Estimated due date</label>
                  <input id="due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
                </div>
                <button className="btn btn-primary" disabled={busy} type="submit">Save tracker</button>
              </form>
            </div>
          )}

          {section === 'doctors' && (
            <div className="doctor-directory">
              <div className="doctor-directory-heading">
                <div>
                  <span className="eyebrow">Your maternal care team</span>
                  <h2>Find a care provider</h2>
                  <p className="muted">Choose an approved provider to request a visit or start a private conversation.</p>
                </div>
                <span className="pill">{doctors.length} providers</span>
              </div>
              {doctors.length === 0 ? (
                <div className="panel"><EmptyState>There are no approved providers available yet. Check back after a provider is verified.</EmptyState></div>
              ) : (
                <div className="doctor-directory-grid">
                  {doctors.map((doctor) => (
                    <article className="doctor-card" key={doctor.uid}>
                      <div className="doctor-card-top">
                        <div className="doctor-avatar">{doctor.name?.charAt(0)?.toUpperCase() || 'D'}</div>
                        <span className={`pill ${doctor.availability === false ? 'pill-yellow' : 'pill-green'}`}>
                          {doctor.availability === false ? 'Unavailable' : 'Available'}
                        </span>
                      </div>
                      <h3>{doctor.name}</h3>
                      <p>{doctor.specialization || 'Maternal healthcare provider'}</p>
                      <div className="doctor-card-actions">
                        <button className="btn btn-primary btn-small" disabled={doctor.availability === false} onClick={() => chooseDoctor(doctor.uid)} type="button">
                          Request visit
                        </button>
                        <Link className="btn btn-light btn-small" to={`/mother/messages?doctor=${encodeURIComponent(doctor.uid)}`}>
                          Message
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {selectedDoctor && (
                <form className="panel doctor-request-form" onSubmit={submitAppointment}>
                  <h3>Request a visit with {doctors.find((doctor) => doctor.uid === selectedDoctor)?.name || 'your provider'}</h3>
                  <div className="form-field">
                    <label htmlFor="appointment-type">Reason for appointment</label>
                    <input id="appointment-type" value={appointmentType} onChange={(event) => setAppointmentType(event.target.value)} maxLength={120} required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="appointment-date">Preferred date</label>
                    <input id="appointment-date" type="date" min={new Date().toISOString().slice(0, 10)} value={preferredDate} onChange={(event) => setPreferredDate(event.target.value)} required />
                  </div>
                  <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Sending request…' : 'Send appointment request'}</button>
                </form>
              )}
            </div>
          )}

          {section === 'appointments' && (
            <div className="panel">
              <h3>Your appointment requests</h3>
              {appointments.length === 0 ? <EmptyState>No appointments yet. Visit the doctor directory to request one.</EmptyState> : appointments.map((appointment) => (
                <div className="list-row" key={appointment.id}>
                  <div><strong>{appointment.appointmentType}</strong><div className="muted">{appointment.doctorName} · {displayDate(appointment.preferredDate)}</div></div>
                  <div className="flex items-center gap-2">
                    <span className="pill">{appointment.status}</span>
                    {['requested', 'confirmed'].includes(appointment.status) && (
                      <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => cancelAppointment(appointment.id)} type="button">Cancel</button>
                    )}
                  </div>
                </div>
              ))}
              <Link className="btn btn-light btn-small mt-4" to="/mother/doctors">Find a provider</Link>
            </div>
          )}

          {section === 'messages' && (
            <div className="message-workspace">
              <aside className="message-contacts panel">
                <div className="message-contact-heading"><h3>Care team</h3><span>{doctors.length}</span></div>
                {doctors.length === 0 ? (
                  <EmptyState>Connect with an approved provider to start a conversation.</EmptyState>
                ) : doctors.map((doctor) => (
                  <button
                    className={`message-contact ${selectedDoctor === doctor.uid ? 'active' : ''}`}
                    key={doctor.uid}
                    onClick={() => chooseDoctor(doctor.uid)}
                    type="button"
                  >
                    <span className="doctor-avatar">{doctor.name?.charAt(0)?.toUpperCase() || 'D'}</span>
                    <span><strong>{doctor.name}</strong><small>{doctor.specialization || 'Care provider'}</small></span>
                  </button>
                ))}
                <Link className="text-link mt-4" to="/mother/doctors">Find a provider</Link>
              </aside>
              <section className="panel message-thread">
                {selectedDoctor ? (
                  <>
                    <header className="thread-header">
                      <div>
                        <h3>{doctors.find((doctor) => doctor.uid === selectedDoctor)?.name || 'Care provider'}</h3>
                        <span className="muted">{doctors.find((doctor) => doctor.uid === selectedDoctor)?.specialization || 'Private care conversation'}</span>
                      </div>
                      <Link className="btn btn-light btn-small" to="/mother/doctors">Provider details</Link>
                    </header>
                    <div className="thread-messages" aria-live="polite">
                      {messages.filter((message) => message.participants?.includes(selectedDoctor)).length === 0 ? (
                        <EmptyState>No messages yet. Send a message to start this conversation.</EmptyState>
                      ) : messages.filter((message) => message.participants?.includes(selectedDoctor)).map((message) => (
                        <article className={`message-bubble ${message.senderUid === user.uid ? 'sent' : 'received'}`} key={message.id}>
                          <strong>{message.senderUid === user.uid ? 'You' : message.senderName || 'Care provider'}</strong>
                          <p>{message.text}</p>
                          <small>{displayDate(message.createdAt)}</small>
                        </article>
                      ))}
                    </div>
                    <form className="thread-composer" onSubmit={submitMessage}>
                      <label className="sr-only" htmlFor="message-text">Write a message</label>
                      <textarea id="message-text" value={messageText} maxLength={2000} onChange={(event) => setMessageText(event.target.value)} placeholder="Write a private message…" required />
                      <button className="btn btn-primary" disabled={busy || !messageText.trim()} type="submit">{busy ? 'Sending…' : 'Send message'}</button>
                    </form>
                  </>
                ) : (
                  <div className="message-empty">
                    <MessageCircle size={30} />
                    <h3>Select a care provider</h3>
                    <p className="muted">Choose someone from your care team to view messages or start a conversation.</p>
                  </div>
                )}
              </section>
            </div>
          )}

          {section === 'records' && (
            <div className="panel">
              <h3>Private health notes</h3>
              <p className="muted mb-4">
                Notes are saved in your private account, not shared with providers, and limited to 5,000 characters.
                File uploads are unavailable on the no-billing setup.
              </p>
              <form onSubmit={submitRecord}>
                <div className="form-field">
                  <label htmlFor="record-title">Note title</label>
                  <input id="record-title" value={recordTitle} maxLength={120} onChange={(event) => setRecordTitle(event.target.value)} required />
                </div>
                <div className="form-field">
                  <label htmlFor="record-notes">Note</label>
                  <textarea id="record-notes" value={recordNotes} maxLength={5000} onChange={(event) => setRecordNotes(event.target.value)} required />
                </div>
                <button className="btn btn-primary" disabled={busy} type="submit">Save private note</button>
              </form>
              <div className="mt-5">
                {records.length === 0 ? <EmptyState>No private notes saved.</EmptyState> : records.map((record) => (
                  <div className="list-row" key={record.id}>
                    <div className="flex items-start gap-3">
                      <FileText size={18} />
                      <div><strong>{record.title}</strong><div className="muted">{record.notes}</div><small className="text-[#7b8780]">{displayDate(record.createdAt)}</small></div>
                    </div>
                    <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => removeRecord(record.id)} type="button">Delete</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'promotions' && (
            <div className="panel">
              <h3>Available promotions</h3>
              {promotions.length === 0 ? <EmptyState>No active promotions are available.</EmptyState> : promotions.map((promotion) => (
                <article className="promotion mb-3" key={promotion.id}>
                  <h4>{promotion.title}</h4>
                  <p>{promotion.description}</p>
                  {promotion.endDate && <span className="muted">Available until {displayDate(promotion.endDate)}</span>}
                </article>
              ))}
            </div>
          )}

          {section === 'profile' && (
            <div className="profile-workspace">
              <section className="panel profile-summary">
                <span className="eyebrow">Your care space</span>
                <h2>Make MamaCare yours</h2>
                <p className="muted">Keep your contact details and pregnancy information current so your care experience stays connected.</p>
                <div className="profile-summary-stats">
                  <div><small>Account</small><strong>{profile.email}</strong></div>
                  <div><small>Estimated due date</small><strong>{dueDate ? displayDate(dueDate) : 'Not added yet'}</strong></div>
                </div>
                <div className="profile-shortcuts">
                  <Link className="btn btn-light" to="/mother/doctors">Find a care provider</Link>
                  <Link className="btn btn-light" to="/mother/messages">Open messages</Link>
                </div>
              </section>
              <section className="panel">
                <h3>Personal details</h3>
                <form onSubmit={saveMotherProfile}>
                  <div className="form-field">
                    <label htmlFor="profile-name">Full name</label>
                    <input id="profile-name" value={profile.name} maxLength={100} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="profile-email">Email</label>
                    <input id="profile-email" value={profile.email} readOnly type="email" />
                  </div>
                  <div className="form-field">
                    <label htmlFor="profile-due-date">Estimated due date</label>
                    <input id="profile-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
                    <p className="muted mt-2">Your due date is private and can also be updated from the pregnancy tracker.</p>
                  </div>
                  <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save my details'}</button>
                </form>
              </section>
            </div>
          )}

          {section === 'routine' && (
            <div className="panel">
              <h3>Daily care routine</h3>
              {carePlans.length === 0 ? (
                <p className="muted">Your care team has not added a personal routine. Ask your provider for guidance that fits your care plan.</p>
              ) : carePlans.map((plan) => (
                <article className="list-row items-start" key={plan.id}>
                  <div><strong>{plan.title}</strong><p className="muted">{plan.notes}</p></div>
                </article>
              ))}
            </div>
          )}

          {section === 'tips' && (
            <div className="panel">
              <h3>Pregnancy health information</h3>
              <p className="muted">Discuss nutrition, supplements, movement, and any symptoms with your healthcare provider. Advice depends on your individual health and pregnancy.</p>
              <p className="muted mt-3">For urgent concerns, contact your local maternity or emergency services.</p>
            </div>
          )}
        </>
      )}
    </>
  )
}
