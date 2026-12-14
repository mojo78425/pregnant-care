
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import Brand from './Brand'

const navigation = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['How it works', '/how-it-works'],
  ['Contact', '/contact'],
  ['Admin portal', '/admin-portal'],
]

export default function Header({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const isDashboardPage = /^\/(mother|doctor|admin)(\/|$)/.test(
    location.pathname
  )

  const displayName =
    typeof user?.name === 'string' &&
      user.name.trim() &&
      user.name.trim().toLowerCase() !== 'undefined'
      ? user.name.trim().split(/\s+/)[0]
      : user?.email?.split('@')[0] || 'there'

  function closeMenu() {
    setOpen(false)
  }

  return (
    <header className="site-header fixed left-0 right-0 top-0 z-50 border-b border-[#edf0ec] bg-white/95 backdrop-blur-md">

      <div className="container flex min-h-[76px] items-center justify-between gap-5">

        <Brand />

        {/* Public navigation */}
        {!isDashboardPage && (
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 text-sm font-semibold text-[#536159] lg:flex"
          >
            {navigation.map(([label, href]) => (
              <Link
                key={href}
                className="transition-colors hover:text-[#c96e93]"
                to={href}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        {/* User information */}
        <div className="flex shrink-0 items-center gap-2">

          {user ? (
            <>
              <span className="hidden text-sm font-semibold text-[#536159] sm:inline">
                Hi, {displayName}
              </span>

              <button
                aria-label="Sign out"
                className="inline-flex items-center gap-2 rounded-lg bg-[#f7f5f2] px-3 py-2 text-sm font-bold text-[#536159] transition-colors hover:bg-[#f1ece8]"
                onClick={onLogout}
                type="button"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                className="hidden rounded-lg border border-[#f0dce4] px-4 py-2 text-sm font-bold text-[#a95d79] transition-colors hover:bg-[#fff5f8] sm:inline-flex"
                to="/login"
              >
                Log in
              </Link>

              <Link
                className="inline-flex rounded-lg bg-[#c96e93] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#b95d82]"
                to="/login"
              >
                Get started
              </Link>
            </>
          )}

          {/* Mobile menu */}
          {!isDashboardPage && (
            <button
              aria-controls="mobile-navigation"
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="inline-flex items-center justify-center rounded-lg p-2 text-[#35443c] transition-colors hover:bg-[#f7f5f2] lg:hidden"
              onClick={() => setOpen((isOpen) => !isOpen)}
              type="button"
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          )}

        </div>
      </div>

      {/* Mobile navigation */}
      {open && !isDashboardPage && (
        <nav
          aria-label="Mobile navigation"
          className="grid gap-1 border-t border-[#f0eae7] bg-white px-5 py-3 lg:hidden"
          id="mobile-navigation"
        >
          {navigation.map(([label, href]) => (
            <Link
              key={href}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#536159] transition-colors hover:bg-[#fff5f8] hover:text-[#c96e93]"
              onClick={closeMenu}
              to={href}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}

    </header>
  )
}
