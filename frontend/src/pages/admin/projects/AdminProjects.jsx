import {
  useCallback,
  useRef,
  useState,
} from 'react'

import {
  Link,
  useLocation,
} from 'react-router-dom'

import {
  Plus,
  Search,
  RefreshCw,
  FolderOpen,
  Pencil,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Star,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'
import useAdminQuery from '../../../hooks/useAdminQuery'

import DashboardState from '../../../components/admin/DashboardState'
import PublicationBadge from '../../../components/admin/PublicationBadge'

import ProjectConfirmDialog from '../../../components/admin/projects/ProjectConfirmDialog'

import projectOptions from '../../../config/projectOptions.json'

import {
  listAdminProjects,
  changeProjectPublication,
  deleteAdminProject,
  getProjectError,
} from '../../../services/projectAdminService'

const defaultFilters = {
  search: '',
  category: '',
  publicationStatus: '',
  status: '',
  featured: '',
  sort: 'display-order',
}

function formatLabel(value) {
  return String(value || 'Unknown')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
}

function FilterSelect({
  name,
  label,
  values,
  options,
  onChange,
}) {
  return (
    <label className="project-field">
      <span>{label}</span>

      <select
        name={name}
        value={values[name]}
        onChange={onChange}
      >
        {options.map(option => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function ProjectActions({
  project,
  disabled,
  onAction,
}) {
  const id = project._id || project.id

  const status = project.publicationStatus

  return (
    <div className="project-row-actions">

      {status !== 'archived' && (
        <Link
          to={`/admin/projects/${id}/edit`}
          className="project-action-link"
          aria-label={`Edit ${project.title}`}
        >
          <Pencil size={15} aria-hidden="true" />
          Edit
        </Link>

      
      )}

      <Link
  to={`/admin/projects/${id}/media`}
  className="project-action-link"
  aria-label={`Manage media for ${project.title}`}
>
  Media
</Link>

      {status === 'draft' && (
        <button
          type="button"
          className="project-action-button"
          onClick={() => onAction(project, 'publish')}
          disabled={disabled}
        >
          Publish
        </button>
      )}

      {['published', 'archived'].includes(status) && (
        <button
          type="button"
          className="project-action-button"
          onClick={() => onAction(project, 'draft')}
          disabled={disabled}
        >
          Return to draft
        </button>
      )}

      {status !== 'archived' && (
        <button
          type="button"
          className="project-action-button"
          onClick={() => onAction(project, 'archive')}
          disabled={disabled}
        >
          Archive
        </button>
      )}

      {status === 'archived' && (
        <button
          type="button"
          className="project-action-button project-text-danger"
          onClick={() => onAction(project, 'delete')}
          disabled={disabled}
        >
          Delete
        </button>
      )}

    </div>
  )
}

export default function AdminProjects() {
  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const location = useLocation()

  const [filters, setFilters] = useState(defaultFilters)

  const [applied, setApplied] = useState({
    ...defaultFilters,
    page: 1,
  })

  const [pending, setPending] = useState(null)
  const [busy, setBusy] = useState(false)

  const [notice, setNotice] = useState(
    location.state?.notice || ''
  )

  const [actionError, setActionError] = useState('')

  const mutationLock = useRef(false)

  const load = useCallback(
    signal => listAdminProjects(
      {
        ...applied,
        limit: 10,
      },
      signal
    ),
    [applied]
  )

  const query = useAdminQuery(
    load,
    JSON.stringify(applied)
  )

  const projects = query.data?.projects ?? []

  const pagination = query.data?.pagination

  function changeFilter(event) {
    const { name, value } = event.target

    setFilters(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  function applyFilters(event) {
    event.preventDefault()

    setApplied({
      ...filters,
      page: 1,
    })
  }

  function resetFilters() {
    setFilters(defaultFilters)

    setApplied({
      ...defaultFilters,
      page: 1,
    })
  }

  function requestAction(project, action) {
    setNotice('')
    setActionError('')

    if (action === 'publish') {
      if (
        !project.description?.trim() ||
        !project.technologies?.length
      ) {
        setActionError(
          'Add a detailed description and at least one technology before publishing.'
        )

        return
      }
    }

    setPending({
      project,
      action,
    })
  }

  async function confirmAction() {
    if (
      !pending ||
      mutationLock.current ||
      !csrfToken
    ) return

    mutationLock.current = true

    setBusy(true)
    setActionError('')
    setNotice('')

    const { project, action } = pending

    const id = project._id || project.id

    try {
      if (action === 'delete') {
        await deleteAdminProject(id, csrfToken)
      } else {
        await changeProjectPublication(
          id,
          action,
          csrfToken
        )
      }

      const messages = {
        publish: 'Project published successfully.',
        draft: 'Project returned to draft.',
        archive: 'Project archived successfully.',
        delete: 'Project permanently deleted.',
      }

      setNotice(messages[action])

      setApplied(previous => ({
        ...previous,
        page: 1,
      }))

      query.reload()
    } catch (error) {
      setActionError(getProjectError(error))

      if ([401, 403].includes(error.response?.status)) {
        void refreshSession()
      }
    } finally {
      mutationLock.current = false

      setBusy(false)
      setPending(null)
    }
  }

  return (
    <div className="cms-dashboard project-manager">

      <Link
        to="/admin/dashboard"
        className="cms-link"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to overview
      </Link>

      <div className="cms-page-heading">

        <div>
          <h1>Projects</h1>

          <p>
            Create, edit and publish your portfolio projects.
          </p>
        </div>

        <div className="project-toolbar">
          <button
            type="button"
            className="cms-button"
            onClick={query.reload}
            disabled={query.loading || busy}
          >
            <RefreshCw size={17} aria-hidden="true" />
            Refresh
          </button>

          <Link
            to="/admin/projects/new"
            className="project-button project-button-primary"
          >
            <Plus size={19} aria-hidden="true" />
            New project
          </Link>
        </div>

      </div>

      {notice && (
        <div
          className="project-alert project-alert-success"
          role="status"
        >
          {notice}
        </div>
      )}

      {actionError && (
        <div
          className="project-alert project-alert-error"
          role="alert"
        >
          {actionError}
        </div>
      )}

      {!csrfToken && (
        <div
          className="project-alert project-alert-error"
          role="alert"
        >
          Your session needs verification before making changes.
          <button
            type="button"
            className="cms-button"
            onClick={() => void refreshSession()}
          >
            Verify session
          </button>
        </div>
      )}

      <section className="cms-panel">

        <form
          className="project-filters"
          onSubmit={applyFilters}
        >
          <label className="project-field project-search">
            <span>Search</span>

            <div className="project-search-input">
              <Search size={18} aria-hidden="true" />

              <input
                type="search"
                name="search"
                value={filters.search}
                onChange={changeFilter}
                maxLength={100}
                placeholder="Title, description or technology"
              />
            </div>
          </label>

          <FilterSelect
            name="publicationStatus"
            label="Publication"
            values={filters}
            onChange={changeFilter}
            options={[
              { value: '', label: 'All publications' },
              { value: 'draft', label: 'Draft' },
              { value: 'published', label: 'Published' },
              { value: 'archived', label: 'Archived' },
            ]}
          />

          <FilterSelect
            name="category"
            label="Category"
            values={filters}
            onChange={changeFilter}
            options={[
              { value: '', label: 'All categories' },

              ...projectOptions.categories.map(value => ({
                value,
                label: formatLabel(value),
              })),
            ]}
          />

          <FilterSelect
            name="status"
            label="Development status"
            values={filters}
            onChange={changeFilter}
            options={[
              { value: '', label: 'All statuses' },

              ...projectOptions.statuses.map(value => ({
                value,
                label: formatLabel(value),
              })),
            ]}
          />

          <FilterSelect
            name="featured"
            label="Featured"
            values={filters}
            onChange={changeFilter}
            options={[
              { value: '', label: 'All projects' },
              { value: 'true', label: 'Featured only' },
              { value: 'false', label: 'Not featured' },
            ]}
          />

          <FilterSelect
            name="sort"
            label="Sort by"
            values={filters}
            onChange={changeFilter}
            options={[
              { value: 'display-order', label: 'Display order' },
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
              { value: 'title-asc', label: 'Title A–Z' },
              { value: 'title-desc', label: 'Title Z–A' },
            ]}
          />

          <div className="project-toolbar">
            <button
              type="submit"
              className="project-button project-button-primary"
              disabled={busy}
            >
              Apply filters
            </button>

            <button
              type="button"
              className="cms-button"
              onClick={resetFilters}
              disabled={busy}
            >
              Reset
            </button>
          </div>
        </form>

      </section>

      <DashboardState
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
      />

      {query.data && (
        <section className="cms-panel">

          <div className="cms-panel-heading">
            <div>
              <h2>Project records</h2>
              <p>{pagination.total} matching projects</p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="cms-empty">
              <FolderOpen size={42} aria-hidden="true" />

              <h3>No projects found</h3>

              <p>
                Change your filters or create a new project.
              </p>

              <Link
                to="/admin/projects/new"
                className="project-button project-button-primary"
              >
                <Plus size={17} aria-hidden="true" />
                New project
              </Link>
            </div>
          ) : (
            <div className="cms-table-wrap">
              <table className="cms-table project-table">
                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Category</th>
                    <th scope="col">Status</th>
                    <th scope="col">Publication</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.map(project => (
                    <tr key={project._id || project.id}>

                      <td>
                        <div className="project-table-title">
                          <strong>{project.title}</strong>

                          {project.featured && (
                            <span
                              className="project-featured-icon"
                              title="Featured project"
                            >
                              <Star
                                size={16}
                                fill="currentColor"
                                aria-label="Featured project"
                              />
                            </span>
                          )}
                        </div>

                        <small className="project-muted">
                          /{project.slug}
                        </small>

                        <div className="project-tech-tags">
                          {(project.technologies || [])
                            .slice(0, 3)
                            .map((technology, index) => (
                              <span key={`${technology}-${index}`}>
                                {technology}
                              </span>
                            ))}
                        </div>
                      </td>

                      <td>
                        {formatLabel(project.category)}
                      </td>

                      <td>
                        {formatLabel(project.status)}
                      </td>

                      <td>
                        <PublicationBadge
                          status={project.publicationStatus}
                        />
                      </td>

                      <td>
                        <ProjectActions
                          project={project}
                          disabled={busy || !csrfToken}
                          onAction={requestAction}
                        />
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="cms-pagination">
            <button
              type="button"
              className="cms-button"
              disabled={
                !pagination.hasPreviousPage ||
                busy
              }
              onClick={() => {
                setApplied(previous => ({
                  ...previous,
                  page: previous.page - 1,
                }))
              }}
            >
              <ChevronLeft size={17} aria-hidden="true" />
              Previous
            </button>

            <span>
              Page {pagination.page} of {
                Math.max(1, pagination.totalPages)
              }
            </span>

            <button
              type="button"
              className="cms-button"
              disabled={!pagination.hasNextPage || busy}
              onClick={() => {
                setApplied(previous => ({
                  ...previous,
                  page: previous.page + 1,
                }))
              }}
            >
              Next
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>

        </section>
      )}

      {pending && (
        <ProjectConfirmDialog
          project={pending.project}
          action={pending.action}
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={confirmAction}
        />
      )}

    </div>
  )
}