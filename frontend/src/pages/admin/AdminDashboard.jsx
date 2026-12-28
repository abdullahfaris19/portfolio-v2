import { useRef } from 'react'

import { Link } from 'react-router-dom'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import {
  FolderKanban,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  RefreshCw,
  ArrowUpRight,
  Activity,
  Database,
  Server,
  FolderOpen,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'
import useAdminQuery from '../../hooks/useAdminQuery'

import DashboardState from '../../components/admin/DashboardState'
import PublicationBadge from '../../components/admin/PublicationBadge'

import {
  getDashboardData,
  getDashboardHealth,
} from '../../services/adminDashboardService'

gsap.registerPlugin(useGSAP)

const modules = [
  {
    key: 'projects',
    label: 'Projects',
    path: '/admin/projects',
    icon: FolderKanban,
    color: 'teal',
  },
  {
    key: 'skills',
    label: 'Technical skills',
    path: '/admin/skills',
    icon: Code2,
    color: 'blue',
  },
  {
    key: 'experiences',
    label: 'Experience',
    path: '/admin/experiences',
    icon: BriefcaseBusiness,
    color: 'purple',
  },
  {
    key: 'educations',
    label: 'Education',
    path: '/admin/educations',
    icon: GraduationCap,
    color: 'amber',
  },
]

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat(
    undefined,

    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(date)
}

function PublicationOverview({ publication }) {
  const statuses = [
    {
      key: 'published',
      label: 'Published',
    },
    {
      key: 'draft',
      label: 'Draft',
    },
    {
      key: 'archived',
      label: 'Archived',
    },
  ]

  if (publication.other > 0) {
    statuses.push({
      key: 'other',
      label: 'Other',
    })
  }

  return (
    <section className="cms-panel cms-enter">

      <div className="cms-panel-heading">

        <div>
          <h2>Publication status</h2>
          <p>Distribution of your project records</p>
        </div>

        <strong className="cms-publication-total">
          {publication.total}
        </strong>

      </div>

      <div className="cms-progress-list">

        {statuses.map(({ key, label }) => {
          const count = publication[key] || 0

          const percentage =
            publication.total > 0
              ? count / publication.total * 100
              : 0

          return (
            <div
              key={key}
              className="cms-progress-item"
            >

              <div className="cms-progress-label">
                <PublicationBadge status={key} />

                <strong>{count}</strong>
              </div>

              <div
                className="cms-progress-track"
                aria-hidden="true"
              >
                <div
                  className={`cms-progress-fill cms-fill-${key}`}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>

              <small>
                {label}: {percentage.toFixed(0)}%
              </small>

            </div>
          )
        })}

      </div>

    </section>
  )
}

function SystemHealth({ health }) {
  return (
    <section className="cms-panel cms-enter">

      <div className="cms-panel-heading">

        <div>
          <h2>System health</h2>
          <p>Latest backend readiness check</p>
        </div>

        <Activity size={23} aria-hidden="true" />

      </div>

      {health.loading ? (
        <p role="status" className="cms-muted">
          Checking system health...
        </p>
      ) : health.error ? (
        <div className="cms-health-error">

          <p role="alert">
            System health could not be verified.
          </p>

          <button
            type="button"
            className="cms-button"
            onClick={health.reload}
          >
            Retry
          </button>

        </div>
      ) : (
        <div className="cms-health-list">

          <div className="cms-health-item">

            <Server size={21} aria-hidden="true" />

            <span>Express API</span>

            <span className="cms-health-status cms-health-good">
              {health.data.api}
            </span>

          </div>

          <div className="cms-health-item">

            <Database size={21} aria-hidden="true" />

            <span>MongoDB Atlas</span>

            <span className={
              `cms-health-status ${
                health.data.database === 'Connected'
                  ? 'cms-health-good'
                  : 'cms-health-warning'
              }`
            }>
              {health.data.database}
            </span>

          </div>

        </div>
      )}

    </section>
  )
}

function RecentProjects({ projects }) {
  return (
    <section className="cms-panel cms-enter">

      <div className="cms-panel-heading">

        <div>
          <h2>Recently updated projects</h2>
          <p>Latest five project records</p>
        </div>

        <Link
          to="/admin/projects"
          className="cms-link"
        >
          View all
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>

      </div>

      {projects.length === 0 ? (
        <div className="cms-empty">

          <FolderOpen
            size={38}
            aria-hidden="true"
          />

          <h3>No projects in the database yet</h3>

          <p>
            Your project records will appear here
            after you add them to the CMS.
          </p>

          <Link
            to="/admin/projects"
            className="cms-button"
          >
            Browse project records
          </Link>

        </div>
      ) : (
        <div className="cms-table-wrap">

          <table className="cms-table">

            <thead>
              <tr>
                <th>Project</th>
                <th>Category</th>
                <th>Status</th>
                <th>Last updated</th>
              </tr>
            </thead>

            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>

                  <td>
                    <strong>{project.title}</strong>
                  </td>

                  <td className="cms-capitalize">
                    {project.category}
                  </td>

                  <td>
                    <PublicationBadge
                      status={project.publicationStatus}
                    />
                  </td>

                  <td>
                    {formatDate(project.updatedAt)}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

    </section>
  )
}

export default function AdminDashboard() {
  const container = useRef(null)

  const { user } = useAuth()

  const summary = useAdminQuery(
    getDashboardData,
    'dashboard'
  )

  const health = useAdminQuery(
    getDashboardHealth,
    'health'
  )

  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    'Administrator'

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',

      () => {
        gsap.from(
          '.cms-enter',

          {
            opacity: 0,
            y: 20,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power3.out',
          }
        )
      }
    )

    return () => media.revert()

  }, {
    scope: container,

    dependencies: [
      summary.loading,
    ],

    revertOnUpdate: true,
  })

  function refreshDashboard() {
    summary.reload()
    health.reload()
  }

  const refreshing =
    summary.loading || health.loading

  return (
    <div
      ref={container}
      className="cms-dashboard"
    >

      <div className="cms-page-heading cms-enter">

        <div>

          <h1>Dashboard</h1>

          <p>
            Welcome back, {firstName}.
            Manage your portfolio from here.
          </p>

        </div>

        <button
          type="button"
          className="cms-button"
          onClick={refreshDashboard}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={
              refreshing ? 'cms-rotate' : ''
            }
            aria-hidden="true"
          />

          {refreshing ? 'Refreshing...' : 'Refresh'}

        </button>

      </div>

      <DashboardState
        loading={summary.loading}
        error={summary.error}
        onRetry={summary.reload}
      />

      {summary.data && (
        <>

          <div className="cms-stat-grid">

            {modules.map((module) => {
              const Icon = module.icon

              return (
                <Link
                  key={module.key}
                  to={module.path}
                  className="cms-stat-card cms-enter"
                >

                  <div className="cms-stat-top">

                    <span className={
                      `cms-stat-icon cms-icon-${module.color}`
                    }>
                      <Icon
                        size={23}
                        aria-hidden="true"
                      />
                    </span>

                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                    />

                  </div>

                  <span className="cms-stat-label">
                    {module.label}
                  </span>

                  <strong className="cms-stat-value">
                    {summary.data.statistics[module.key]}
                  </strong>

                </Link>
              )
            })}

          </div>

          <div className="cms-overview-grid">

            <PublicationOverview
              publication={summary.data.publication}
            />

            <SystemHealth health={health} />

          </div>

          <RecentProjects
            projects={summary.data.recentProjects}
          />

          <section className="cms-panel cms-enter">

            <div className="cms-panel-heading">

              <div>
                <h2>Quick navigation</h2>
                <p>Browse your portfolio content</p>
              </div>

            </div>

            <div className="cms-quick-actions">

              {modules.map((module) => (
                <Link
                  key={module.key}
                  to={module.path}
                  className="cms-quick-action"
                >
                  <module.icon
                    size={19}
                    aria-hidden="true"
                  />

                  {module.label}
                </Link>
              ))}

            </div>

          </section>

          <p className="cms-updated">
            Last updated: {formatDate(summary.data.generatedAt)}
          </p>

        </>
      )}

      {!summary.data && (
        <SystemHealth health={health} />
      )}

    </div>
  )
}