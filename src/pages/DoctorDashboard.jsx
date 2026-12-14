import { useEffect, useMemo, useState } from 'react'
import { Activity, CalendarDays, MessageCircle, Users } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import Stat from '../components/Stat'
import {
  createCarePlan,
  listAppointments,
  listCarePlans,
  listMessages,
  markMessagesRead,
  sendMessage,
  updateAppointmentStatus,
  updateProfile,
} from '../data/firestore'

const pageTitles = {
  home: 'Doctor dashboard',
  patients: 'My patients',
  appointments: 'Appointments',
  messages: 'Messages',
  'care-plans': 'Care plans',
  schedule: 'My schedule',
  profile: 'My profile',
}

function displayDate(value) {
  if (!value) return 'Date not set'
  const date = typeof value?.toDate === 'function'
    ? value.toDate()
    : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleDateString()
}

export default function DoctorDashboard({ user, section }) {
  const [appointments, setAppointments] = useState([])
  const [messages, setMessages] = useState([])
  const [carePlans, setCarePlans] = useState([])
  const [profileName, setProfileName] = useState(user.name)
  const [specialization, setSpecialization] = useState(user.specialization || '')
  const [available, setAvailable] = useState(user.availability !== false)
  const [selectedPatient, setSelectedPatient] = useState('')
  const [messageText, setMessageText] = useState('')
  const [planTitle, setPlanTitle] = useState('')
  const [planNotes, setPlanNotes] = useState('')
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
        if (['home', 'patients', 'appointments', 'schedule', 'care-plans', 'messages'].includes(section)) {
          const result = await listAppointments(user.uid, 'doctor')
          if (active) setAppointments(result)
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
        if (section === 'care-plans') {
          const result = await listCarePlans(user.uid, 'doctor')
          if (active) setCarePlans(result)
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

  const patients = useMemo(() => {
    const seen = new Map()
    appointments.forEach((appointment) => {
      if (appointment.motherUid && !seen.has(appointment.motherUid)) {
        seen.set(appointment.motherUid, {
          uid: appointment.motherUid,
          name: appointment.motherName || 'Mother',
        })
      }
    })
    return [...seen.values()]
  }, [appointments])

  const confirmedAppointments = appointments.filter((appointment) => ['confirmed', 'completed'].includes(appointment.status))
  const activeAppointments = appointments.filter((appointment) => !['cancelled', 'declined', 'completed'].includes(appointment.status))

  async function saveAvailability(nextAvailable) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateProfile(user.uid, { availability: nextAvailable })
      setAvailable(nextAvailable)
      setNotice('Availability updated.')
    } catch (saveError) {
      setError(saveError.message || 'Unable to update availability.')
    } finally {
      setBusy(false)
    }
  }

  async function changeAppointment(appointmentId, status) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateAppointmentStatus(appointmentId, status)
      setNotice(`Appointment ${status}.`)
      setRefreshKey((key) => key + 1)
    } catch (updateError) {
      setError(updateError.message || 'Unable to update the appointment.')
    } finally {
      setBusy(false)
    }
  }

  async function submitMessage(event) {
    event.preventDefault()
    if (!selectedPatient || !messageText.trim()) {
      setError('Choose a patient and enter a message.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await sendMessage({
        senderUid: user.uid,
        senderName: profileName,
        recipientUid: selectedPatient,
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

  async function submitCarePlan(event) {
    event.preventDefault()
    const appointment = confirmedAppointments.find(
      (entry) => entry.id === selectedPatient,
    )
    if (!appointment) {
      setError('Choose a confirmed appointment for this care plan.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await createCarePlan({
        doctorUid: user.uid,
        motherUid: appointment.motherUid,
        appointmentId: appointment.id,
        title: planTitle,
        notes: planNotes,
      })
      setPlanTitle('')
      setPlanNotes('')
      setNotice('Care plan saved privately to this appointment.')
      setRefreshKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save the care plan.')
    } finally {
      setBusy(false)
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await updateProfile(user.uid, {
        name: profileName.trim(),
        specialization: specialization.trim(),
      })
      setNotice('Professional profile updated.')
    } catch (saveError) {
      setError(saveError.message || 'Unable to update your profile.')
    } finally {
      setBusy(false)
    }
  }

  const title = pageTitles[section] || pageTitles.home

  return (
    <>
      <PageHeading
        title={title}
        sub={`Welcome, ${user.name}. Manage your verified care workspace.`}
        action={(
          <button
            className={`btn ${available ? 'btn-sage' : 'btn-ghost'}`}
            disabled={busy}
            onClick={() => saveAvailability(!available)}
            type="button"
          >
            <span className="dot" style={{ background: available ? '#4b8a60' : '#a4aaa6' }} />
            {available ? 'Available' : 'Unavailable'}
          </button>
        )}
      />
      {error && <div className="notice mb-4" role="alert">{error}</div>}
      {notice && <div className="mb-4 rounded-xl bg-[#e6f4e9] p-3 text-sm text-[#376b46]" role="status">{notice}</div>}
      {loading ? (
        <p className="muted py-8">Loading your information…</p>
      ) : (
        <>
          {section === 'home' && (
            <>
              <div className="stats">
                <Stat label="Patients" value={patients.length} note="From your appointments" icon={<Users size={18} />} />
                <Stat label="Appointment requests" value={appointments.filter((item) => item.status === 'requested').length} note="Awaiting your review" icon={<CalendarDays size={18} />} />
                <Stat label="Messages" value={messages.length} note="Your conversations" icon={<MessageCircle size={18} />} />
                <Stat label="Availability" value={available ? 'Available' : 'Unavailable'} note="Your current setting" icon={<Activity size={18} />} />
              </div>
              <div className="panel">
                <h3>Upcoming appointments</h3>
                {activeAppointments.length === 0 ? (
                  <p className="empty">You have no appointment requests yet.</p>
                ) : activeAppointments.map((appointment) => (
                  <div className="list-row" key={appointment.id}>
                    <div><strong>{appointment.motherName}</strong><div className="muted">{appointment.appointmentType} · {displayDate(appointment.preferredDate)}</div></div>
                    <span className="pill">{appointment.status}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'appointments' && (
            <div className="panel">
              <h3>Appointment requests</h3>
              {appointments.length === 0 ? <p className="empty">No appointment requests have been sent to you.</p> : appointments.map((appointment) => (
                <div className="list-row" key={appointment.id}>
                  <div><strong>{appointment.motherName}</strong><div className="muted">{appointment.appointmentType} · {displayDate(appointment.preferredDate)}</div></div>
                  <div className="flex items-center gap-2">
                    <span className="pill">{appointment.status}</span>
                    {appointment.status === 'requested' && (
                      <>
                        <button className="btn btn-primary btn-small" disabled={busy} onClick={() => changeAppointment(appointment.id, 'confirmed')} type="button">Confirm</button>
                        <button className="btn btn-light btn-small" disabled={busy} onClick={() => changeAppointment(appointment.id, 'declined')} type="button">Decline</button>
                      </>
                    )}
                    {appointment.status === 'confirmed' && (
                      <button className="btn btn-light btn-small" disabled={busy} onClick={() => changeAppointment(appointment.id, 'completed')} type="button">Complete</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'patients' && (
            <div className="panel">
              <h3>Patients from your appointments</h3>
              {patients.length === 0 ? <p className="empty">Patients appear here after an appointment request is sent to you.</p> : patients.map((patient) => (
                <div className="list-row" key={patient.uid}>
                  <div><strong>{patient.name}</strong><div className="muted">Connected through an appointment request</div></div>
                  <span className="pill">Care team</span>
                </div>
              ))}
            </div>
          )}

          {section === 'schedule' && (
            <div className="panel">
              <h3>Requested appointment dates</h3>
              {appointments.length === 0 ? <p className="empty">No appointment dates have been requested.</p> : appointments.map((appointment) => (
                <div className="list-row" key={appointment.id}>
                  <div><strong>{displayDate(appointment.preferredDate)}</strong><div className="muted">{appointment.motherName} · {appointment.appointmentType}</div></div>
                  <span className="pill">{appointment.status}</span>
                </div>
              ))}
            </div>
          )}

          {section === 'messages' && (
            <div className="panel">
              <h3>Messages</h3>
              {messages.length === 0 ? <p className="empty">No messages in your account.</p> : messages.map((message) => (
                <div className="list-row" key={message.id}>
                  <div><strong>{message.senderName || 'Care team member'}</strong><p className="muted">{message.text}</p></div>
                  <span className="pill">{message.senderUid === user.uid ? 'Sent' : 'Received'}</span>
                </div>
              ))}
              {patients.length > 0 && (
                <form className="mt-5 border-t border-[#f0ecea] pt-5" onSubmit={submitMessage}>
                  <div className="form-field">
                    <label htmlFor="patient-message">Patient</label>
                    <select id="patient-message" value={selectedPatient} onChange={(event) => setSelectedPatient(event.target.value)} required>
                      <option value="">Choose a patient</option>
                      {patients.map((patient) => <option key={patient.uid} value={patient.uid}>{patient.name}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="doctor-message">Message</label>
                    <textarea id="doctor-message" value={messageText} maxLength={2000} onChange={(event) => setMessageText(event.target.value)} required />
                  </div>
                  <button className="btn btn-primary" disabled={busy} type="submit">Send message</button>
                </form>
              )}
            </div>
          )}

          {section === 'care-plans' && (
            <div className="panel">
              <h3>Care plans</h3>
              {carePlans.length === 0 ? <p className="empty">No care plans saved.</p> : carePlans.map((plan) => (
                <article className="list-row items-start" key={plan.id}>
                  <div><strong>{plan.title}</strong><p className="muted">{plan.notes}</p><small className="text-[#7b8780]">Patient: {appointments.find((item) => item.motherUid === plan.motherUid)?.motherName || 'Appointment patient'}</small></div>
                </article>
              ))}
              {confirmedAppointments.length > 0 && (
                <form className="mt-5 border-t border-[#f0ecea] pt-5" onSubmit={submitCarePlan}>
                  <h3>Create a care plan</h3>
                  <div className="form-field">
                    <label htmlFor="plan-appointment">Confirmed appointment</label>
                    <select id="plan-appointment" value={selectedPatient} onChange={(event) => setSelectedPatient(event.target.value)} required>
                      <option value="">Choose an appointment</option>
                      {confirmedAppointments.map((appointment) => <option key={appointment.id} value={appointment.id}>{appointment.motherName} · {displayDate(appointment.preferredDate)}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="plan-title">Title</label>
                    <input id="plan-title" value={planTitle} maxLength={120} onChange={(event) => setPlanTitle(event.target.value)} required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="plan-notes">Care plan notes</label>
                    <textarea id="plan-notes" value={planNotes} maxLength={5000} onChange={(event) => setPlanNotes(event.target.value)} required />
                  </div>
                  <button className="btn btn-primary" disabled={busy} type="submit">Save care plan</button>
                </form>
              )}
            </div>
          )}

          {section === 'profile' && (
            <div className="panel">
              <h3>Professional profile</h3>
              <form onSubmit={saveProfile}>
                <div className="form-field"><label htmlFor="doctor-name">Professional name</label><input id="doctor-name" value={profileName} maxLength={100} onChange={(event) => setProfileName(event.target.value)} required /></div>
                <div className="form-field"><label htmlFor="doctor-email">Email</label><input id="doctor-email" type="email" value={user.email} readOnly /></div>
                <div className="form-field"><label htmlFor="doctor-specialization">Specialization</label><input id="doctor-specialization" value={specialization} maxLength={120} onChange={(event) => setSpecialization(event.target.value)} required /></div>
                <button className="btn btn-primary" disabled={busy} type="submit">Save profile</button>
              </form>
            </div>
          )}
        </>
      )}
    </>
  )
}
