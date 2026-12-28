import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

import {
  LayoutDashboard,
  LogOut,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

export default function AdminLayout() {
  const {
    user,
    logout,
    busy,
  } = useAuth()

  const [error, setError] = useState('')

  const loggingOut = busy === 'logout'

  async function handleLogout() {
    setError('')

    try {
      await logout()
    } catch (logoutError) {
      setError(logoutError.message)
    }
  }

  return (
    <div className="admin-dashboard-layout">

      <aside className="admin-sidebar">

        <div className="admin-sidebar-content">

          <nav aria-label="Administrator navigation">

            <NavLink
              to="/admin/dashboard"
              end
              className={({ isActive }) =>
                `admin-nav-link ${
                  isActive ? 'admin-nav-active' : ''
                }`
              }
            >
              <LayoutDashboard
                size={19}
                aria-hidden="true"
              />
              Overview
            </NavLink>

          </nav>

        </div>

        <div className="admin-sidebar-account">

          <div className="admin-account">

            <div
              className="admin-avatar"
              aria-hidden="true"
            >
              {user?.name
                ?.trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase() || 'A'}
            </div>

            <div className="admin-account-details">

              <strong>{user?.name}</strong>

              <span>Administrator</span>

            </div>

          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >

            {loggingOut ? (
              <span
                className="admin-spinner"
                aria-hidden="true"
              />
            ) : (
              <LogOut
                size={18}
                aria-hidden="true"
              />
            )}

            {loggingOut ? 'Signing out...' : 'Sign out'}

          </button>

          {error && (
            <p
              className="admin-alert"
              role="alert"
            >
              {error}
            </p>
          )}

        </div>

      </aside>

      <div className="admin-dashboard-content">
        <Outlet />
      </div>

    </div>
  )
}