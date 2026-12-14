import { useParams } from 'react-router-dom'
import ProtectedDashboard from './ProtectedDashboard'
import NavigateLogin from '../components/NavigateLogin'

const allowedSections = {
  mother: ['tracker', 'doctors', 'appointments', 'messages', 'routine', 'records', 'tips', 'promotions', 'profile'],
  doctor: ['patients', 'appointments', 'messages', 'care-plans', 'schedule', 'profile'],
  admin: ['mothers', 'doctors', 'admins', 'appointments', 'records', 'promotions', 'reports', 'settings'],
}

export default function RoleSection({ authReady, user, onLogout, role, sessionError }) {
  const { section } = useParams()

  if (!allowedSections[role]?.includes(section)) {
    return <NavigateLogin />
  }

  return (
    <ProtectedDashboard
      authReady={authReady}
      user={user}
      onLogout={onLogout}
      role={role}
      section={section}
      sessionError={sessionError}
    />
  )
}
