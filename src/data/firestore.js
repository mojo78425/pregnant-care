import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

function database() {
  if (!db) {
    throw new Error('Firebase is not configured. Add your project settings to .env and restart the app.')
  }
  return db
}

function documents(snapshot) {
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))
}

export async function updateProfile(uid, changes) {
  await updateDoc(doc(database(), 'users', uid), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function getMotherPrivateProfile(uid) {
  const snapshot = await getDoc(doc(database(), 'privateProfiles', uid))
  return snapshot.exists() ? snapshot.data() : {}
}

export async function updateMotherPrivateProfile(uid, changes) {
  await setDoc(doc(database(), 'privateProfiles', uid), {
    uid,
    ...changes,
    updatedAt: serverTimestamp(),
  }, { merge: true })
}

export async function listAppointments(uid, role) {
  const field = role === 'mother' ? 'motherUid' : role === 'doctor' ? 'doctorUid' : null
  const reference = collection(database(), 'appointments')
  const snapshot = await getDocs(field ? query(reference, where(field, '==', uid)) : reference)
  return documents(snapshot)
}

export async function requestAppointment({
  motherUid,
  motherName,
  doctorUid,
  doctorName,
  appointmentType,
  preferredDate,
}) {
  return addDoc(collection(database(), 'appointments'), {
    motherUid,
    motherName,
    doctorUid,
    doctorName,
    appointmentType,
    preferredDate,
    status: 'requested',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateAppointmentStatus(appointmentId, status) {
  await updateDoc(doc(database(), 'appointments', appointmentId), {
    status,
    updatedAt: serverTimestamp(),
  })
}

export async function listCarePlans(uid, role) {
  const field = role === 'mother' ? 'motherUid' : 'doctorUid'
  const snapshot = await getDocs(query(
    collection(database(), 'carePlans'),
    where(field, '==', uid),
  ))
  return documents(snapshot)
}

export async function createCarePlan({ doctorUid, motherUid, appointmentId, title, notes }) {
  return addDoc(collection(database(), 'carePlans'), {
    doctorUid,
    motherUid,
    appointmentId,
    title: title.trim(),
    notes: notes.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function listApprovedDoctors() {
  const snapshot = await getDocs(query(
    collection(database(), 'users'),
    where('role', '==', 'doctor'),
    where('status', '==', 'approved'),
  ))
  return documents(snapshot)
}

export async function listUsers(role) {
  const reference = collection(database(), 'users')
  const snapshot = await getDocs(role ? query(reference, where('role', '==', role)) : reference)
  return documents(snapshot)
}

export async function listMessages(uid) {
  const snapshot = await getDocs(query(
    collection(database(), 'messages'),
    where('participants', 'array-contains', uid),
  ))
  return documents(snapshot).sort((left, right) => {
    const leftTime = left.createdAt?.toMillis?.() || 0
    const rightTime = right.createdAt?.toMillis?.() || 0
    return leftTime - rightTime
  })
}

export async function markMessagesRead(messages, uid) {
  const unreadMessages = messages.filter(
    (message) => message.recipientUid === uid && !message.readAt,
  )

  for (let offset = 0; offset < unreadMessages.length; offset += 400) {
    const batch = writeBatch(database())
    unreadMessages.slice(offset, offset + 400).forEach((message) => {
      batch.update(doc(database(), 'messages', message.id), {
        readAt: serverTimestamp(),
      })
    })
    await batch.commit()
  }
}

export async function sendMessage({ senderUid, senderName, recipientUid, text }) {
  return addDoc(collection(database(), 'messages'), {
    senderUid,
    senderName,
    recipientUid,
    participants: [senderUid, recipientUid],
    text: text.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function listPromotions(includeInactive = false) {
  const reference = collection(database(), 'promotions')
  const snapshot = await getDocs(includeInactive ? reference : query(reference, where('active', '==', true)))
  return documents(snapshot)
}

export async function createPromotion({ title, description, endDate }) {
  return addDoc(collection(database(), 'promotions'), {
    title: title.trim(),
    description: description.trim(),
    endDate,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function setPromotionActive(promotionId, active) {
  await updateDoc(doc(database(), 'promotions', promotionId), {
    active,
    updatedAt: serverTimestamp(),
  })
}

export async function updateUserStatus(uid, status) {
  await updateDoc(doc(database(), 'users', uid), {
    status,
    updatedAt: serverTimestamp(),
  })
}

export async function listHealthRecords(uid) {
  const snapshot = await getDocs(query(
    collection(database(), 'healthRecords'),
    where('ownerUid', '==', uid),
  ))
  return documents(snapshot)
}

export async function createHealthRecord({ uid, title, notes }) {
  const cleanTitle = title.trim()
  const cleanNotes = notes.trim()
  if (!cleanTitle || cleanTitle.length > 120) {
    throw new Error('Enter a record title of 1 to 120 characters.')
  }
  if (!cleanNotes || cleanNotes.length > 5000) {
    throw new Error('Enter a note of 1 to 5,000 characters.')
  }
  return addDoc(collection(database(), 'healthRecords'), {
    ownerUid: uid,
    title: cleanTitle,
    notes: cleanNotes,
    createdAt: serverTimestamp(),
  })
}

export async function deleteHealthRecord(recordId) {
  await deleteDoc(doc(database(), 'healthRecords', recordId))
}

export async function createContactMessage({ name, email, message }) {
  return addDoc(collection(database(), 'contactMessages'), {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function listContactMessages() {
  const snapshot = await getDocs(collection(database(), 'contactMessages'))
  return documents(snapshot).sort((left, right) => {
    const leftTime = left.createdAt?.toMillis?.() || 0
    const rightTime = right.createdAt?.toMillis?.() || 0
    return rightTime - leftTime
  })
}
