
import { NavLink, Link } from 'react-router-dom'
import { Home, CircleHelp } from 'lucide-react'
import { iconMap, motherMenu, doctorMenu, adminMenu } from '../data/constants'

export default function DashboardLayout({ children, role }) {
  const menu =
    role === 'mother'
      ? motherMenu
      : role === 'doctor'
        ? doctorMenu
        : adminMenu

  return (
    <div className="dashboard-wrap">
      <aside className="sidebar max-[680px]:flex max-[680px]:min-h-0 max-[680px]:gap-1 max-[680px]:overflow-x-auto max-[680px]:px-3 max-[680px]:py-2">

        <div className="side-label max-[680px]:hidden">
          {role} workspace
        </div>

        {menu.map(([label, path, iconName]) => {
          const Icon = iconMap[iconName] || Home

          return (
            <NavLink
              key={path}
              end={path === `/${role}`}
              to={path}
              className={({ isActive }) =>
                `side-link max-[680px]:mb-0 max-[680px]:shrink-0 max-[680px]:whitespace-nowrap max-[680px]:px-3 max-[680px]:py-2 ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          )
        })}

        <div className="mt-8 rounded-xl border border-[#f1d5dd] bg-white p-3 max-[680px]:hidden">
          <Link
            to={`/${role}/help`}
            className="flex items-center gap-2 text-sm font-extrabold text-black transition-colors hover:text-[#c45d7c]"
          >
            <CircleHelp size={17} />
            Need help?
          </Link>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Click here for a simple guide on how to use MamaCare.
          </p>
        </div>

        <Link
          to={`/${role}/help`}
          className="hidden shrink-0 items-center gap-2 rounded-lg border border-[#f1d5dd] px-3 py-2 text-xs font-bold text-black max-[680px]:inline-flex"
        >
          <CircleHelp size={15} />
          Need help?
        </Link>

      </aside>

      <main className="dash-main">
        {children}
      </main>
    </div>
  )
}
