import { NavLink } from 'react-router-dom'
import { Home } from 'lucide-react'
import { iconMap, motherMenu, doctorMenu, adminMenu } from '../data/constants'

export default function DashboardLayout({ children, role }) {
  const menu = role === 'mother' ? motherMenu : role === 'doctor' ? doctorMenu : adminMenu

  return (
    <div className="dashboard-wrap">
      <aside className="sidebar max-[680px]:flex max-[680px]:min-h-0 max-[680px]:gap-1 max-[680px]:overflow-x-auto max-[680px]:px-3 max-[680px]:py-2">
        <div className="side-label max-[680px]:hidden">{role} workspace</div>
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
        <div className="mt-8 rounded-xl bg-white/10 p-3 max-[680px]:hidden">
          <div className="text-[11px] font-extrabold">Need help?</div>
          <p className="muted text-[11px] leading-5 text-white/70">
            Contact your organization’s administrator for account assistance.
          </p>
        </div>
      </aside>
      <main className="dash-main">{children}</main>
    </div>
  )
}
