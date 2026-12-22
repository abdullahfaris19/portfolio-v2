
import { Link, Outlet } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

function AdminLayout() {
  return (
    <div className="min-h-screen bg-page text-foreground">

      <header className="border-b border-[var(--color-border)] bg-panel">

        <div className="site-container flex h-20 items-center justify-between">

          <div className="flex items-center gap-3">

            <ShieldCheck
              size={26}
              className="text-brand"
              aria-hidden="true"
            />

            <span className="font-display text-lg font-bold">
              FARIS<span className="text-brand">.CMS</span>
            </span>

          </div>

          <Link
            to="/"
            className="text-sm text-subtle hover:text-brand"
          >
            Back to Portfolio
          </Link>

        </div>

      </header>

      <main className="site-container py-16">
        <Outlet />
      </main>

    </div>
  )
}

export default AdminLayout
