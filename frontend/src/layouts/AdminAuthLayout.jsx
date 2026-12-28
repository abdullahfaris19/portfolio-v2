import { Link, Outlet } from 'react-router-dom'

import {
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react'

import AuthProvider from '../context/AuthProvider'
import ThemeToggle from '../components/ui/ThemeToggle'

export default function AdminAuthLayout() {
  return (
    <AuthProvider>

      <div className="admin-shell">

        <header className="admin-header">

          <div className="admin-header-inner">

            <Link
              to="/admin"
              className="admin-brand"
              aria-label="Faris CMS home"
            >
              <span className="admin-brand-icon">
                <ShieldCheck
                  size={25}
                  aria-hidden="true"
                />
              </span>

              <span>
                FARIS<span className="admin-accent">.CMS</span>
              </span>
            </Link>

            <div className="admin-header-actions">

              <ThemeToggle />

              <Link
                to="/"
                className="admin-back-link"
              >
                <ArrowLeft
                  size={16}
                  aria-hidden="true"
                />

                <span>Portfolio</span>
              </Link>

            </div>

          </div>

        </header>

        <main className="admin-main">
          <Outlet />
        </main>

      </div>

    </AuthProvider>
  )
}