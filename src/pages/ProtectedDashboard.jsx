
import DashboardLayout from '../components/DashboardLayout'
import NavigateLogin from '../components/NavigateLogin'
import MotherDashboard from './MotherDashboard'
import DoctorDashboard from './DoctorDashboard'
import AdminDashboard from './AdminDashboard'
import HelpPage from './HelpPage'

export default function ProtectedDashboard({
  authReady,
  user,
  onLogout,
  role,
  section,
  sessionError,
}) {
  if (!authReady) {
    return (
      <p className="mx-auto max-w-5xl px-5 py-12 text-center text-[#647168]">
        Loading your secure account…
      </p>
    )
  }

  if (!user) {
    if (sessionError) {
      return (
        <p className="notice mx-auto my-10 max-w-2xl">
          {sessionError}
        </p>
      )
    }

    return <NavigateLogin />
  }

  if (user.role !== role) {
    return <NavigateLogin />
  }

  if (user.status === 'pending-verification') {
    const pendingMessage =
      role === 'doctor'
        ? 'Your doctor account is waiting for administrator verification. You will be able to use the doctor dashboard after approval.'
        : 'Your administrator account request is waiting for approval by an active administrator. Dashboard access will be available after approval.'

    return (
      <div className="mx-auto my-12 max-w-xl px-5">
        <div className="notice">
          {pendingMessage}
        </div>

        <button
          className="btn btn-light mt-4"
          onClick={onLogout}
          type="button"
        >
          Sign out
        </button>
      </div>
    )
  }

  const requiredStatus = role === 'doctor' ? 'approved' : 'active'

  if (user.status !== requiredStatus) {
    return (
      <p className="notice mx-auto my-10 max-w-2xl">
        This account is not active. Contact the administrator for help.
      </p>
    )
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout} role={role}>
      {section === 'help' ? (
        <HelpPage role={role} />
      ) : role === 'mother' ? (
        <MotherDashboard user={user} section={section} />
      ) : role === 'doctor' ? (
        <DoctorDashboard user={user} section={section} />
      ) : (
        <AdminDashboard user={user} section={section} />
      )}
    </DashboardLayout>
  )
}
