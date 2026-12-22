
import { LockKeyhole, ArrowLeft } from 'lucide-react'

import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'

function AdminLogin() {
  return (
    <div className="mx-auto max-w-md">

      <GlassCard className="text-center">

        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-2xl bg-[var(--color-glow)]">

          <LockKeyhole
            size={36}
            className="text-brand"
            aria-hidden="true"
          />

        </div>

        <h1 className="text-3xl">
          Admin Portal
        </h1>

        <p className="mt-5 text-sm text-subtle">
          The secure content management dashboard
          is currently under development.
        </p>

        <p className="mt-4 font-mono text-xs text-brand">
          AUTHENTICATION COMING SOON
        </p>

        <Button
          to="/"
          variant="secondary"
          icon={ArrowLeft}
          className="mt-8"
        >
          Return to Portfolio
        </Button>

      </GlassCard>

    </div>
  )
}

export default AdminLogin
