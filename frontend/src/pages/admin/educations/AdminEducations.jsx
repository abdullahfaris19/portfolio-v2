import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'

import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  Archive,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  CalendarDays,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'
import useAdminQuery from '../../../hooks/useAdminQuery'

import DashboardState from '../../../components/admin/DashboardState'
import PublicationBadge from '../../../components/admin/PublicationBadge'
import EducationForm from '../../../components/admin/educations/EducationForm'

import configuration from '../../../config/educationOptions.json'

import {
  listAdminContent,
  getAdminContent,
  createAdminContent,
  updateAdminContent,
  changeContentPublication,
  deleteAdminContent,
  getContentError,
  isUncertainContentWrite,
} from '../../../services/contentAdminService'

import {
  buildEducationQuery,
  formatEducationLabel,
  getEducationFieldLabel,
  formatEducationPeriod,
  safeEducationUrl,
} from '../../../utils/educationForm'

const RESOURCE = 'educations'

function getId(record) {
  return record._id || record.id
}

function unwrapResult(result) {
  return result?.success === true
    ? result.data
    : result
}

function EducationLogo({ url }) {
  const [failed, setFailed] = useState(false)

  if (!url || failed) {
    return (
      <div className="education-logo">
        <GraduationCap
          size={28}
          aria-hidden="true"
        />
      </div>
    )
  }

  return (
    <div className="education-logo">
      <img
        src={url}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

function EducationCard({
  record,
  disabled,
  onEdit,
  onPublication,
  onDelete,
}) {
  const publication = record.publicationStatus

  const logo = safeEducationUrl(
    record.institutionLogo?.url
    || record.institutionLogoUrl
    || record.institutionLogo
    || ''
  )

  const credential = safeEducationUrl(
    record.credentialUrl
  )

  const isDraft = publication === 'draft'

  const isPublished =
    publication === 'published'

  const isArchived =
    publication === 'archived'

  return (
    <article className="education-record-card">

      <div className="education-card-top">

        <EducationLogo
          key={logo}
          url={logo}
        />

        <PublicationBadge
          status={publication}
        />

      </div>

      <div className="education-record-title">

        <h3>{record.qualification}</h3>

        <p>{record.institution}</p>

      </div>

      <div className="education-tags">

        {record.type && (
          <span className="education-tag">
            {formatEducationLabel(record.type)}
          </span>
        )}

        {record.status && (
          <span className="education-tag education-status">
            {formatEducationLabel(record.status)}
          </span>
        )}

        {record.featured && (
          <span className="education-tag">
            Featured
          </span>
        )}

      </div>

      <div className="education-period">

        <CalendarDays
          size={17}
          aria-hidden="true"
        />

        <span>
          {formatEducationPeriod(
            record.startYear,
            record.endYear
          )}
        </span>

      </div>

      {record.fieldOfStudy && (
        <p className="education-muted">
          {record.fieldOfStudy}
        </p>
      )}

      {record.grade && (
        <p className="education-muted">
          Grade: {record.grade}
        </p>
      )}

      {record.description && (
        <p className="education-description">
          {record.description}
        </p>
      )}

      {credential && (
        <a
          className="cms-link education-credential"
          href={credential}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="no-referrer"
        >
          View credential
          <ExternalLink
            size={15}
            aria-hidden="true"
          />
        </a>
      )}

      <div className="education-card-actions">

        {isDraft && (
          <>
            <button
              type="button"
              className="cms-button"
              disabled={disabled}
              onClick={() => onEdit(record)}
            >
              <Pencil size={15} />
              Edit
            </button>

            <button
              type="button"
              className="cms-button education-publish"
              disabled={disabled}
              onClick={() =>
                onPublication(record, 'publish')
              }
            >
              <Globe size={15} />
              Publish
            </button>
          </>
        )}

        {(isPublished || isArchived) && (
          <button
            type="button"
            className="cms-button"
            disabled={disabled}
            onClick={() =>
              onPublication(record, 'draft')
            }
          >
            <FileText size={15} />
            Return to draft
          </button>
        )}

        {(isDraft || isPublished) && (
          <button
            type="button"
            className="cms-button"
            disabled={disabled}
            onClick={() =>
              onPublication(record, 'archive')
            }
          >
            <Archive size={15} />
            Archive
          </button>
        )}

        {(isDraft || isArchived) && (
          <button
            type="button"
            className="cms-button education-danger"
            disabled={disabled}
            onClick={() => onDelete(record)}
          >
            <Trash2 size={15} />
            Delete
          </button>
        )}

      </div>

    </article>
  )
}

function EducationFilters({
  values,
  disabled,
  onChange,
  onApply,
  onReset,
}) {
  return (
    <form
      className="education-filters"
      onSubmit={(event) => {
        event.preventDefault()
        onApply()
      }}
    >
      <fieldset
        className="education-fieldset"
        disabled={disabled}
      >
        <div className="education-filter-grid">

          {Object.entries(
            configuration.filters
          ).map(([name, field]) => (
            <div
              className="education-field"
              key={name}
            >
              <label
                htmlFor={`education-filter-${name}`}
              >
                {getEducationFieldLabel(name)}
              </label>

              {field.kind === 'search' ? (
                <div className="education-search">

                  <Search
                    size={18}
                    aria-hidden="true"
                  />

                  <input
                    id={`education-filter-${name}`}
                    type="search"
                    value={values[name] || ''}
                    maxLength={field.maxLength}
                    placeholder="Search qualifications..."
                    onChange={(event) =>
                      onChange(
                        name,
                        event.target.value
                      )
                    }
                  />
                </div>

              ) : (
                <select
                  id={`education-filter-${name}`}
                  value={values[name] || ''}
                  onChange={(event) =>
                    onChange(
                      name,
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    {name === 'sort'
                      ? 'Default sorting'
                      : 'All'}
                  </option>

                  {field.options.map((option) => (
                    <option
                      key={String(option)}
                      value={String(option)}
                    >
                      {formatEducationLabel(
                        option
                      )}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}

        </div>

        <div className="education-filter-actions">

          <button
            type="submit"
            className="cms-button"
          >
            <Search size={16} />
            Apply filters
          </button>

          <button
            type="button"
            className="cms-button"
            onClick={onReset}
          >
            Reset
          </button>

        </div>
      </fieldset>
    </form>
  )
}

export default function AdminEducations() {
  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const [page, setPage] = useState(1)

  const [filters, setFilters] = useState({})
  const [appliedFilters, setAppliedFilters] =
    useState({})

  const [editor, setEditor] = useState(null)

  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  // Ref-based lock prevents repeated requests
  // from rapid clicks or double submissions.
  const actionLock = useRef(false)

  const parameters = useMemo(
    () => buildEducationQuery(
      configuration.filters,
      appliedFilters,
      page
    ),

    [appliedFilters, page]
  )

  const requestKey = JSON.stringify(parameters)

  const load = useCallback(
    async (signal) => {
      const result = await listAdminContent(
        RESOURCE,
        parameters,
        signal
      )

      return unwrapResult(result)
    },

    [parameters]
  )

  const query = useAdminQuery(
    load,
    requestKey
  )

  const records = query.data?.items || []

  const pagination = query.data?.pagination

  const totalPages = Math.max(
    pagination?.totalPages || 1,
    1
  )

  const locked =
    busy
    || query.loading
    || Boolean(query.error)

  const publishedCount = records.filter(
    (record) =>
      record.publicationStatus === 'published'
  ).length

  const draftCount = records.filter(
    (record) =>
      record.publicationStatus === 'draft'
  ).length

  function handleFilterChange(name, value) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function applyFilters() {
    setPage(1)
    setAppliedFilters({ ...filters })
  }

  function resetFilters() {
    setFilters({})
    setAppliedFilters({})
    setPage(1)
  }

  async function runAction(
    operation,
    {
      write = false,
      successMessage = '',
    } = {}
  ) {
    if (
      actionLock.current
      || query.loading
      || query.error
    ) {
      return
    }

    if (write && !csrfToken) {
      setNotice({
        type: 'error',
        message:
          'Your session must be verified before saving.',
      })

      void refreshSession()
      return
    }

    actionLock.current = true

    setBusy(true)
    setNotice(null)

    try {
      const result = await operation()

      if (write) {
        setEditor(null)
        setPage(1)

        query.reload()

        setNotice({
          type: 'success',
          message: successMessage,
        })
      }

      return result

    } catch (error) {
      const status = error.response?.status

      if ([401, 403].includes(status)) {
        void refreshSession()
      }

      if (
        write &&
        isUncertainContentWrite(error)
      ) {
        // A failed network response does not prove
        // that MongoDB rejected the modification.
        // Refresh before allowing another write.
        setEditor(null)
        setPage(1)
        query.reload()

        setNotice({
          type: 'error',
          message:
            'The result could not be confirmed. Records are being refreshed. Check the record before retrying.',
        })

        return
      }

      const detail = getContentError(error)

      setNotice({
        type: 'error',

        message:
          typeof detail === 'string'
            ? detail
            : detail?.message
              || 'Unable to complete the operation.',
      })

    } finally {
      actionLock.current = false
      setBusy(false)
    }
  }

  function openCreate() {
    if (locked || editor) return

    setNotice(null)

    setEditor({
      record: null,
      key: `new-${Date.now()}`,
    })
  }

  async function openEdit(record) {
    if (locked || editor) return

    await runAction(async () => {
      const result = await getAdminContent(
        RESOURCE,
        getId(record)
      )

      const detail = unwrapResult(result)

      if (!detail || !getId(detail)) {
        throw new Error(
          'Invalid education record.'
        )
      }

      if (
        detail.publicationStatus !== 'draft'
      ) {
        setNotice({
          type: 'error',
          message:
            'Return this qualification to draft before editing.',
        })

        query.reload()
        return
      }

      setEditor({
        record: detail,
        key: `${getId(detail)}-${Date.now()}`,
      })
    })
  }

  async function handleSave(payload) {
    if (!editor) return

    const record = editor.record

    await runAction(
      () => record
        ? updateAdminContent(
            RESOURCE,
            getId(record),
            payload,
            csrfToken
          )
        : createAdminContent(
            RESOURCE,
            payload,
            csrfToken
          ),

      {
        write: true,

        successMessage: record
          ? 'Education updated successfully.'
          : 'Education draft created successfully.',
      }
    )
  }

  async function handlePublication(
    record,
    action
  ) {
    if (
      locked
      || editor
      || !['publish', 'draft', 'archive'].includes(
        action
      )
    ) {
      return
    }

    const descriptions = {
      publish: 'Publish',
      draft: 'Return to draft',
      archive: 'Archive',
    }

    const confirmed = window.confirm(
      `${descriptions[action]}: ${record.qualification}?`
    )

    if (!confirmed) return

    await runAction(
      () => changeContentPublication(
        RESOURCE,
        getId(record),
        action,
        csrfToken
      ),

      {
        write: true,

        successMessage:
          'Publication status updated successfully.',
      }
    )
  }

  async function handleDelete(record) {
    if (
      locked
      || editor
      || !['draft', 'archived'].includes(
        record.publicationStatus
      )
    ) {
      return
    }

    const confirmed = window.confirm(
      `Permanently delete "${record.qualification}"? This action cannot be undone.`
    )

    if (!confirmed) return

    await runAction(
      () => deleteAdminContent(
        RESOURCE,
        getId(record),
        csrfToken
      ),

      {
        write: true,
        successMessage:
          'Education deleted successfully.',
      }
    )
  }

  return (
    <div className="cms-dashboard skills-manager education-manager">

      <Link
        to="/admin/dashboard"
        className="cms-link"
      >
        <ArrowLeft size={17} />
        Back to overview
      </Link>

      <div className="cms-page-heading">

        <div>
          <h1>Education management</h1>
          <p>
            Manage qualifications, academic
            achievements and certifications.
          </p>
        </div>

        <div className="education-heading-actions">

          <button
            type="button"
            className="cms-button"
            disabled={
              busy
              || query.loading
              || Boolean(editor)
            }
            onClick={query.reload}
          >
            <RefreshCw
              size={17}
              aria-hidden="true"
            />
            Refresh
          </button>

          <button
            type="button"
            className="education-primary"
            disabled={
              locked || Boolean(editor)
            }
            onClick={openCreate}
          >
            <Plus size={18} />
            Add education
          </button>

        </div>
      </div>

      {notice && (
        <div
          className={
            `education-alert education-alert-${notice.type}`
          }
          role={
            notice.type === 'error'
              ? 'alert'
              : 'status'
          }
        >
          {notice.message}
        </div>
      )}

      {busy && !editor && (
        <p
          className="education-muted"
          role="status"
        >
          Processing your request...
        </p>
      )}

      {editor && (
        <EducationForm
          key={editor.key}
          record={editor.record}
          busy={busy}
          onSave={handleSave}
          onCancel={() => {
            if (!busy) setEditor(null)
          }}
        />
      )}

      <div className="education-stat-grid">

        <div className="education-stat">
          <GraduationCap size={22} />
          <span>Matching qualifications</span>
          <strong>
            {pagination?.total ?? '—'}
          </strong>
        </div>

        <div className="education-stat">
          <Globe size={22} />
          <span>Published on this page</span>
          <strong className="education-green">
            {query.data ? publishedCount : '—'}
          </strong>
        </div>

        <div className="education-stat">
          <FileText size={22} />
          <span>Drafts on this page</span>
          <strong className="education-amber">
            {query.data ? draftCount : '—'}
          </strong>
        </div>

      </div>

      <EducationFilters
        values={filters}
        disabled={
          locked || Boolean(editor)
        }
        onChange={handleFilterChange}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      <DashboardState
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
      />

      {query.data && (
        <section className="cms-panel">

          <div className="cms-panel-heading">

            <div>
              <h2>Qualifications</h2>

              <p>
                {pagination?.total ?? 0} matching
                records
              </p>
            </div>

          </div>

          {records.length === 0 ? (
            <div className="education-empty">

              <GraduationCap
                size={42}
                aria-hidden="true"
              />

              <h3>No qualifications found</h3>

              <p>
                Add your first qualification or
                change the active filters.
              </p>

              <button
                type="button"
                className="education-primary"
                onClick={openCreate}
                disabled={
                  locked || Boolean(editor)
                }
              >
                <Plus size={17} />
                Add education
              </button>

            </div>
          ) : (
            <div className="education-record-grid">

              {records.map((record) => (
                <EducationCard
                  key={getId(record)}
                  record={record}
                  disabled={
                    locked || Boolean(editor)
                  }
                  onEdit={openEdit}
                  onPublication={handlePublication}
                  onDelete={handleDelete}
                />
              ))}

            </div>
          )}

          <div className="cms-pagination">

            <button
              type="button"
              className="cms-button"
              disabled={
                locked
                || Boolean(editor)
                || page <= 1
              }
              onClick={() =>
                setPage((previous) => previous - 1)
              }
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              className="cms-button"
              disabled={
                locked
                || Boolean(editor)
                || page >= totalPages
              }
              onClick={() =>
                setPage((previous) => previous + 1)
              }
            >
              Next
              <ChevronRight size={17} />
            </button>

          </div>

        </section>
      )}

    </div>
  )
}