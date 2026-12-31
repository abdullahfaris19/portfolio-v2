import { useState } from 'react'

import {
  Link,
  NavLink,
  Outlet,
} from 'react-router-dom'

import RouteBoundary from '../routes/RouteBoundary.jsx'

import {
  LayoutDashboard,
  FolderKanban,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ChevronDown,
  LogOut,
  ArrowUpRight,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const navigation = [
  {
    label: 'Overview',
    to: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Projects',
    to: '/admin/projects',
    icon: FolderKanban,
  },
  {
    label: 'Skills',
    to: '/admin/skills',
    icon: Code2,
  },
  {
    label: 'Experience',
    to: '/admin/experiences',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Education',
    to: '/admin/educations',
    icon: GraduationCap,
  },
]

export default function AdminLayout() {
  const {
    user,
    logout,
    busy,
  } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AF'

  const loggingOut = busy === 'logout'

  async function handleLogout() {
    setLogoutError('')

    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <div
      className="cms-layout"
      data-collapsed={collapsed}
    >

      <aside className="cms-sidebar">

        <div className="cms-sidebar-heading">

          <span className="cms-sidebar-label">
            Workspace
          </span>

          <button
            type="button"
            className="cms-icon-button cms-desktop-toggle"
            aria-label={
              collapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'
            }
            aria-expanded={!collapsed}
            onClick={() => {
              setCollapsed((previous) => !previous)
            }}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>

          <button
            type="button"
            className="cms-icon-button cms-mobile-toggle"
            aria-label={
              mobileOpen
                ? 'Close navigation'
                : 'Open navigation'
            }
            aria-expanded={mobileOpen}
            aria-controls="cms-navigation"
            onClick={() => {
              setMobileOpen((previous) => !previous)
            }}
          >
            {mobileOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

        </div>

        <nav
          id="cms-navigation"
          className="cms-sidebar-nav"
          data-mobile-open={mobileOpen}
          aria-label="Administrator navigation"
        >

          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                end={item.to === '/admin/dashboard'}
                className={({ isActive }) =>
                  `cms-nav-link ${
                    isActive ? 'cms-nav-active' : ''
                  }`
                }
                onClick={() => {
                  setMobileOpen(false)
                }}
              >
                <Icon
                  size={20}
                  aria-hidden="true"
                />

                <span className="cms-nav-label">
                  {item.label}
                </span>

              </NavLink>
            )
          })}

        </nav>

        <div className="cms-sidebar-footer">
          <span className="cms-nav-label">
            Portfolio V2.0
          </span>
        </div>

      </aside>

      <section className="cms-workspace">

        <header className="cms-topbar">

          <span className="cms-topbar-label">
            Content management
          </span>

          <details className="cms-account-menu">

            <summary aria-label="Administrator account menu">

              <span className="cms-avatar">
                {initials}
              </span>

              <span className="cms-account-name">

                <strong>{user?.name}</strong>

                <small>Administrator</small>

              </span>

              <ChevronDown
                size={17}
                aria-hidden="true"
              />

            </summary>

            <div className="cms-account-panel">

              <div className="cms-account-info">
                <strong>{user?.name}</strong>
                <small>{user?.email}</small>
              </div>

              <Link
                to="/"
                className="cms-menu-link"
              >
                View portfolio

                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                />
              </Link>

              <button
                type="button"
                className="cms-menu-link"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut
                  ? 'Signing out...'
                  : 'Sign out'}

                <LogOut
                  size={17}
                  aria-hidden="true"
                />
              </button>

              {logoutError && (
                <p
                  className="cms-account-error"
                  role="alert"
                >
                  {logoutError}
                </p>
              )}

            </div>

          </details>

        </header>

        <div className="cms-content">
          <RouteBoundary
  scope="admin"
  resetOnPath
>
  <Outlet />
</RouteBoundary>
        </div>

      </section>

    </div>
  )
}