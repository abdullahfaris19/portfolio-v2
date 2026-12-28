import {
  ShieldCheck,
  LockKeyhole,
  Mail,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function AdminDashboard() {
  const { user } = useAuth()

  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    'Administrator'

  return (
    <section className="admin-overview">

      <div className="admin-overview-heading">

        <h1>
          Welcome, {firstName}.
        </h1>

        <p>
          Overview of your administrator account.
        </p>

      </div>

      <div className="admin-overview-grid">

        <article className="admin-overview-card">

          <div className="admin-overview-card-top">

            <ShieldCheck
              size={28}
              className="admin-accent"
              aria-hidden="true"
            />

            <span className="admin-session-badge">
              <span aria-hidden="true" />
              Active session
            </span>

          </div>

          <h2>Administrator access</h2>

          <p>
            Your administrator account has been
            successfully verified.
          </p>

        </article>

        <article className="admin-overview-card">

          <div className="admin-overview-card-top">

            <LockKeyhole
              size={27}
              className="admin-accent"
              aria-hidden="true"
            />

          </div>

          <h2>Account information</h2>

          <dl className="admin-account-list">

            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>

            <div>
              <dt>
                <Mail
                  size={15}
                  aria-hidden="true"
                />
                Email
              </dt>
              <dd>{user?.email}</dd>
            </div>

            <div>
              <dt>Role</dt>
              <dd>{user?.role}</dd>
            </div>

          </dl>

        </article>

      </div>

      <article className="admin-overview-card">

        <h2>Portfolio content management</h2>

        <p>
          Project, skill, experience and education
          management screens will be connected in
          the upcoming lessons.
        </p>

      </article>

    </section>
  )
}