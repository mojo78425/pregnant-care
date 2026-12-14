
import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'

import {
  auth,
  db,
  firebaseConfigError,
  firebaseReady
} from './firebase'

import Header from './components/Header'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import ProtectedDashboard from './pages/ProtectedDashboard'
import RoleSection from './pages/RoleSection'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import HowItWorksPage from './pages/HowItWorksPage'
import ContactPage from './pages/ContactPage'

export default function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [sessionError, setSessionError] = useState('')
  const [logoutError, setLogoutError] = useState('')

  const location = useLocation()

  // Scroll to the top when changing pages
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Firebase authentication
  useEffect(() => {
    if (!firebaseReady || !auth || !db) {
      setAuthReady(true)
      return undefined
    }

    let active = true
    let latestRequest = 0
    let unsubscribeProfile = null

    const unsubscribe = onAuthStateChanged(auth, (account) => {
      const requestId = ++latestRequest

      unsubscribeProfile?.()
      unsubscribeProfile = null

      if (!account) {
        if (active) {
          setUser(null)
          setSessionError('')
          setAuthReady(true)
        }
        return
      }

      setAuthReady(false)

      unsubscribeProfile = onSnapshot(
        doc(db, 'users', account.uid),

        (profileSnapshot) => {
          if (!active || requestId !== latestRequest) return

          if (!profileSnapshot.exists()) {
            setUser(null)
            setSessionError(
              'Your account profile is missing. Contact the administrator before continuing.'
            )
            setAuthReady(true)
            return
          }

          setUser({
            ...profileSnapshot.data(),
            uid: account.uid
          })

          setSessionError('')
          setAuthReady(true)
        },

        (error) => {
          if (active && requestId === latestRequest) {
            setUser(null)
            setSessionError(
              error.message || 'Unable to load your account profile.'
            )
            setAuthReady(true)
          }
        }
      )
    })

    return () => {
      active = false
      unsubscribeProfile?.()
      unsubscribe()
    }
  }, [])

  // Logout function
  async function logout() {
    setLogoutError('')

    if (!auth) {
      setLogoutError(firebaseConfigError)
      return
    }

    try {
      await signOut(auth)
    } catch (error) {
      setLogoutError(
        error.message || 'Unable to sign out. Please try again.'
      )
    }
  }

  const roles = ['mother', 'doctor', 'admin']

  // Check if the current page is a dashboard
  const isDashboardPage = /^\/(mother|doctor|admin)(\/|$)/.test(
    location.pathname
  )

  return (
    <div className="app-shell">

      {/* Show public navbar only outside dashboards */}
      <Header user={user} onLogout={logout} />

      {logoutError && (
        <p className="notice mx-auto mt-3 max-w-5xl">
          {logoutError}
        </p>
      )}

      {sessionError && (
        <p className="notice mx-auto mt-3 max-w-5xl">
          {sessionError}
        </p>
      )}

      <Routes>

        {/* Public pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin-portal" element={<LoginPage adminPortal />} />

        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact" element={<ContactPage />} />


        {/* Main dashboards */}
        {roles.map((role) => (
          <Route
            key={role}
            path={`/${role}`}
            element={
              <ProtectedDashboard
                authReady={authReady}
                user={user}
                onLogout={logout}
                role={role}
                section="home"
                sessionError={sessionError}
              />
            }
          />
        ))}

        {/* Dashboard sections */}
        <Route
          path="/mother/:section"
          element={
            <RoleSection
              authReady={authReady}
              user={user}
              onLogout={logout}
              role="mother"
              sessionError={sessionError}
            />
          }
        />

        <Route
          path="/doctor/:section"
          element={
            <RoleSection
              authReady={authReady}
              user={user}
              onLogout={logout}
              role="doctor"
              sessionError={sessionError}
            />
          }
        />

        <Route
          path="/admin/:section"
          element={
            <RoleSection
              authReady={authReady}
              user={user}
              onLogout={logout}
              role="admin"
              sessionError={sessionError}
            />
          }
        />

        {/* Unknown pages */}
        <Route path="*" element={<HomePage />} />

      </Routes>
    </div>
  )
}
