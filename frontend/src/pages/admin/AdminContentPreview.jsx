import {
  useCallback,
  useState,
} from 'react'

import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FolderOpen,
} from 'lucide-react'

import useAdminQuery from '../../hooks/useAdminQuery'

import {
  getAdminRecords,
} from '../../services/adminDashboardService'

import DashboardState from '../../components/admin/DashboardState'
import PublicationBadge from '../../components/admin/PublicationBadge'

const resourceConfig = {
  projects: {
    label: 'Projects',
    titleKey: 'title',
    detailKey: 'category',
    detailLabel: 'Category',
  },

  skills: {
    label: 'Technical skills',
    titleKey: 'name',
    detailKey: 'level',
    detailLabel: 'Proficiency',
  },

  experiences: {
    label: 'Professional experience',
    titleKey: 'role',
    detailKey: 'company',
    detailLabel: 'Company',
  },

  educations: {
    label: 'Education',
    titleKey: 'qualification',
    detailKey: 'institution',
    detailLabel: 'Institution',
  },
}

export default function AdminContentPreview({
  resource,
}) {
  const configuration = resourceConfig[resource]

  const [page, setPage] = useState(1)

  const load = useCallback(
    (signal) => getAdminRecords(
      resource,
      page,
      signal
    ),

    [resource, page]
  )

  const query = useAdminQuery(
    load,
    `${resource}:${page}`
  )

  return (
    <div className="cms-dashboard">

      <Link
        to="/admin/dashboard"
        className="cms-link"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to overview
      </Link>

      <div className="cms-page-heading">

        <div>

          <h1>{configuration.label}</h1>

          <p>
            Browse records saved in your portfolio database.
          </p>

        </div>

        <button
          type="button"
          className="cms-button"
          onClick={query.reload}
          disabled={query.loading}
        >
          <RefreshCw
            size={17}
            aria-hidden="true"
          />
          Refresh
        </button>

      </div>

      <DashboardState
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
      />

      {query.data && (
        <section className="cms-panel">

          <div className="cms-panel-heading">

            <div>

              <h2>Records</h2>

              <p>
                {query.data.pagination.total} total
                database records
              </p>

            </div>

          </div>

          {query.data.items.length === 0 ? (
            <div className="cms-empty">

              <FolderOpen
                size={40}
                aria-hidden="true"
              />

              <h3>No records found</h3>

              <p>
                Content creation and editing will be
                available in the management lesson
                for this module.
              </p>

            </div>
          ) : (
            <div className="cms-table-wrap">

              <table className="cms-table">

                <thead>
                  <tr>
                    <th>Record</th>
                    <th>{configuration.detailLabel}</th>
                    <th>Publication</th>
                  </tr>
                </thead>

                <tbody>
                  {query.data.items.map(
                    (record) => (
                      <tr key={record._id || record.id}>

                        <td>
                          <strong>
                            {record[configuration.titleKey]}
                          </strong>
                        </td>

                        <td>
                          {record[configuration.detailKey] || '—'}
                        </td>

                        <td>
                          <PublicationBadge
                            status={record.publicationStatus}
                          />
                        </td>

                      </tr>
                    )
                  )}
                </tbody>

              </table>

            </div>
          )}

          <div className="cms-pagination">

            <button
              type="button"
              className="cms-button"
              disabled={page <= 1}
              onClick={() => {
                setPage((previous) => previous - 1)
              }}
            >
              <ChevronLeft
                size={17}
                aria-hidden="true"
              />
              Previous
            </button>

            <span>
              Page {page} of {query.data.pagination.totalPages}
            </span>

            <button
              type="button"
              className="cms-button"
              disabled={
                page >= query.data.pagination.totalPages
              }
              onClick={() => {
                setPage((previous) => previous + 1)
              }}
            >
              Next
              <ChevronRight
                size={17}
                aria-hidden="true"
              />
            </button>

          </div>

        </section>
      )}

    </div>
  )
}