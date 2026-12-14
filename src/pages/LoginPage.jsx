import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, firebaseConfigError, firebaseReady } from '../firebase'
import Footer from '../components/Footer'
import Brand from '../components/Brand'

const roleOptions = [
  ['mother', '♡', 'Mother'],
  ['doctor', '✚', 'Doctor'],
  ['admin', '✦', 'Admin'],
]

function getErrorMessage(error) {
  if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password'].includes(error.code)) {
    return 'Email or password is incorrect.'
  }
  if (error.code === 'auth/email-already-in-use') {
    return 'An account already uses this email. Please sign in instead.'
  }
  if (error.code === 'auth/weak-password') {
    return 'Choose a password with at least 6 characters.'
  }
  if (error.code === 'permission-denied' || error.code === 'firestore/permission-denied') {
    return 'Firebase denied access. Confirm that Firestore is enabled and the security rules from firestore.rules are deployed.'
  }
  return error.message || 'Unable to continue. Please try again.'
}

export default function LoginPage({ adminPortal = false }) {
  const [role, setRole] = useState('mother')
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (adminPortal) {
      setMode('login')
      setRole('mother')
      setError('')
      setNotice('')
    }
  }, [adminPortal])

  async function submit(event) {
    event.preventDefault()
    if (adminPortal && mode !== 'login') {
      setMode('login')
      setError('The administrator portal only supports sign-in.')
      return
    }
    setError('')
    setNotice('')
    setBusy(true)

    try {
      if (!firebaseReady || !auth || !db) {
        throw new Error(firebaseConfigError || 'Firebase is not configured.')
      }

      let profile
      if (mode === 'register') {
        if (role === 'admin') {
          throw new Error('Administrator accounts must be provisioned by the project owner.')
        }

        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
        profile = {
          uid: credential.user.uid,
          name: name.trim(),
          email: credential.user.email,
          role,
          status: role === 'mother' ? 'active' : 'pending-verification',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }

        try {
          await setDoc(doc(db, 'users', credential.user.uid), profile)
        } catch (profileError) {
          try {
            await deleteUser(credential.user)
          } catch (cleanupError) {
            await signOut(auth)
            throw new Error(
              `The account was created but its profile could not be saved (${profileError.message}). Account cleanup also failed (${cleanupError.message}); contact the project administrator.`,
            )
          }
          throw profileError
        }
      } else {
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
        let profileSnapshot
        try {
          profileSnapshot = await getDoc(doc(db, 'users', credential.user.uid))
        } catch (profileError) {
          await signOut(auth)
          throw profileError
        }
        if (!profileSnapshot.exists()) {
          await signOut(auth)
          throw new Error('Your account profile is missing. Contact the project administrator.')
        }
        profile = { ...profileSnapshot.data(), uid: credential.user.uid }
        if (adminPortal && profile.role !== 'admin') {
          await signOut(auth)
          throw new Error('This portal is for administrator accounts. Sign in with an admin account.')
        }
      }

      navigate(`/${profile.role}`)
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setBusy(false)
    }
  }

  async function resetPassword() {
    setError('')
    setNotice('')
    if (!firebaseReady || !auth) {
      setError(firebaseConfigError || 'Firebase is not configured.')
      return
    }
    if (!email.trim()) {
      setError('Enter your email address first.')
      return
    }

    setBusy(true)
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setNotice('If an account exists for that email, Firebase has sent a password reset link.')
    } catch (resetError) {
      setError(getErrorMessage(resetError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="auth-page">
        <div className="auth-grid">
          <aside className="auth-sidebar">
            <Brand />
            <div className="auth-sidebar-copy">
              <span className="eyebrow">Your care, connected</span>
              <h2>Every step feels more supported.</h2>
              <p>Appointments, pregnancy updates and care conversations in one private place.</p>
            </div>
            <div className="auth-sidebar-note">
              <span>Private &amp; secure</span>
              <small>For mothers and verified care providers</small>
            </div>
          </aside>
          <div className="auth-card">
            <div className="mb-5 text-center">
              <h1 className="mb-1 text-2xl font-extrabold text-[#35443c]">
                {adminPortal ? 'Administrator portal' : 'Welcome to your care space'}
              </h1>
              <p className="muted">
                {adminPortal
                  ? 'Sign in with your administrator account.'
                  : mode === 'register' ? 'Create a secure account to get started.' : 'Sign in with your registered account.'}
              </p>
            </div>

          {!firebaseReady && (
            <div className="notice mb-5" role="alert">
              {firebaseConfigError} Copy `.env.example` to `.env`, add your Firebase web app settings, then restart Vite.
            </div>
          )}

          {!adminPortal && mode === 'register' && (
            <div className="role-options mb-5">
              {roleOptions.map(([value, icon, label]) => (
                <button
                  type="button"
                  key={value}
                  className={`role-option ${role === value ? 'selected' : ''}`}
                  onClick={() => setRole(value)}
                >
                  <span className="mb-1 block text-xl">{icon}</span>
                  {label}
                </button>
              ))}
            </div>
          )}

          {!adminPortal && mode === 'register' && role === 'admin' && (
            <p className="notice mb-4" role="note">
              Admin accounts need approval before they can open the dashboard. The first active admin must be set up by the project owner.
            </p>
          )}

          {!adminPortal && (
          <div className="mb-4 flex rounded-xl bg-[#f7f5f2] p-1">
            <button
              className={`btn flex-1 ${mode === 'login' ? 'btn-primary' : ''}`}
              onClick={() => { setMode('login'); setError(''); setNotice('') }}
              type="button"
            >
              Log in
            </button>
            <button
              className={`btn flex-1 ${mode === 'register' ? 'btn-primary' : ''}`}
              onClick={() => { setMode('register'); setError(''); setNotice('') }}
              type="button"
            >
              Create account
            </button>
          </div>
          )}

          <form onSubmit={submit}>
            {mode === 'register' && (
              <div className="form-field">
                <label htmlFor="account-name">Full name</label>
                <input
                  id="account-name"
                  autoComplete="name"
                  maxLength={100}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="account-email">Email address</label>
              <input
                id="account-email"
                autoComplete="email"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="form-field">
              <label htmlFor="account-password">Password</label>
              <input
                id="account-password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
              />
            </div>

            {error && <div className="notice mb-4" role="alert">{error}</div>}
            {notice && <div className="mb-4 rounded-xl bg-[#e6f4e9] p-3 text-sm text-[#376b46]" role="status">{notice}</div>}

            <button
              className="btn btn-primary w-full"
              disabled={busy || !firebaseReady}
              type="submit"
            >
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {mode === 'login' && (
            <button
              className="mt-4 w-full text-center text-sm font-semibold text-[#a95d79] hover:underline"
              disabled={busy || !firebaseReady}
              onClick={resetPassword}
              type="button"
            >
              Forgot password?
            </button>
          )}

          {adminPortal && (
            <div className="notice mt-4" role="note">
              Admin accounts are created by the project owner and cannot be self-registered. First-time setup requires a Firebase Authentication account and a matching Firestore profile with the admin role.
            </div>
          )}

          {mode === 'register' && role === 'doctor' && (
            <p className="muted mt-4 text-center">
              Doctor accounts require administrator verification before dashboard access.
            </p>
          )}
          <p className="muted mt-4 text-center">
            MamaCare is not an emergency service or a substitute for professional medical care.
          </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
