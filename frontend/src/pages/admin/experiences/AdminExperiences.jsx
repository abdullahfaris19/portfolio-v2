import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  Plus,
  Search,
  RefreshCw,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Pencil,
  Archive,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  ExternalLink,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'

import useAdminQuery from '../../../hooks/useAdminQuery'

import DashboardState from '../../../components/admin/DashboardState'

import PublicationBadge from '../../../components/admin/PublicationBadge'

import ExperienceForm from '../../../components/admin/experiences/ExperienceForm'

import experienceOptions from '../../../config/experienceOptions.json'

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
  formatSkillLabel,
  getSafeSkillUrl,
} from '../../../utils/skillForm'

import {
  buildExperienceQuery,
  formatExperienceRange,
} from '../../../utils/experienceForm'

const RESOURCE = 'experiences'

const INITIAL_FILTERS = {
  search: '',
  employmentType: '',
  workMode: '',
  publicationStatus: '',
  isCurrent: '',
  featured: '',
  sort: '',
  page: 1,
}

function FilterSelect({
  id,
  label,
  value,
  options,
  emptyLabel,
  disabled,
  onChange,
}) {
  return (
    <div className="skills-field">

      <label htmlFor={id}>
        {label}
      </label>

      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >

        <option value="">
          {emptyLabel}
        </option>

        {options.map((option) => {
          const item =
            typeof option === 'string'
              ? {
                  value: option,
                  label: formatSkillLabel(option),
                }
              : option

          return (
            <option
              key={item.value}
              value={item.value}
            >
              {item.label}
            </option>
          )
        })}

      </select>

    </div>
  )
}

function ExperienceCard({
  experience,
  disabled,
  onEdit,
  onPublication,
  onDelete,
}) {
  const status =
    experience.publicationStatus

  const website =
    getSafeSkillUrl(experience.companyWebsite)

  const logo =
  getSafeSkillUrl(
    experience.companyLogo?.url ||
    experience.companyLogoUrl ||
    experience.companyLogo
  )

  const [logoFailed, setLogoFailed] =
    useState(false)

  const responsibilities =
    Array.isArray(experience.responsibilities)
      ? experience.responsibilities
      : []

  const achievements =
    Array.isArray(experience.achievements)
      ? experience.achievements
      : []

  return (
    <article className="experience-record-card">

      <div className="experience-card-top">

        <div
          className="experience-company-icon"
          aria-hidden="true"
        >

          {logo && !logoFailed ? (
            <img
              src={logo}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() =>
                setLogoFailed(true)
              }
            />
          ) : (
            <BriefcaseBusiness size={25} />
          )}

        </div>

        <div className="experience-card-identity">

          <h3>{experience.role}</h3>

          <p>{experience.company}</p>

        </div>

        <PublicationBadge status={status} />

      </div>

      <div className="experience-tags">

        {experience.employmentType && (
          <span className="skills-level-badge">

            {formatSkillLabel(
              experience.employmentType
            )}

          </span>
        )}

        {experience.workMode && (
          <span className="skills-level-badge">

            {formatSkillLabel(
              experience.workMode
            )}

          </span>
        )}

        {experience.isCurrent && (
          <span className="experience-current-badge">
            <span className="experience-current-dot" />
            Current
          </span>
        )}

        {experience.featured && (
          <span className="skills-featured">

            <Star size={15} aria-hidden="true" />

            Featured

          </span>
        )}

      </div>

      <div className="experience-record-meta">

        <div>

          <CalendarDays
            size={17}
            aria-hidden="true"
          />

          {formatExperienceRange(experience)}

        </div>

        {experience.location && (
          <div>

            <MapPin
              size={17}
              aria-hidden="true"
            />

            {experience.location}

          </div>
        )}

      </div>

      {experience.description && (
        <p className="experience-description">
          {experience.description}
        </p>
      )}

      {(responsibilities.length > 0 ||
        achievements.length > 0) && (
        <div className="experience-card-counts">

          <span>
            {responsibilities.length} responsibilities
          </span>

          <span>
            {achievements.length} achievements
          </span>

        </div>
      )}

      {website && (
        <a
          className="cms-link"
          href={website}
          target="_blank"
          rel="noopener noreferrer"
        >

          Company website

          <ExternalLink
            size={14}
            aria-hidden="true"
          />

        </a>
      )}

      <div className="experience-card-footer">

        <span className="skills-muted">

          Order: {experience.displayOrder ?? 0}

        </span>

        <div className="skills-row-actions">

          {status !== 'archived' && (
            <button
              type="button"
              className="skills-action-button"
              disabled={disabled}
              aria-label={`Edit ${experience.role}`}
              onClick={() => onEdit(experience)}
            >

              <Pencil
                size={14}
                aria-hidden="true"
              />

              Edit

            </button>
          )}

          {status === 'draft' && (
            <button
              type="button"
              className="skills-action-button"
              disabled={disabled}
              onClick={() =>
                onPublication(
                  experience,
                  'publish'
                )
              }
            >
              Publish
            </button>
          )}

          {['published', 'archived'].includes(status) && (
            <button
              type="button"
              className="skills-action-button"
              disabled={disabled}
              onClick={() =>
                onPublication(
                  experience,
                  'draft'
                )
              }
            >

              {status === 'archived'
                ? 'Restore'
                : 'Unpublish'}

            </button>
          )}

          {status !== 'archived' && (
            <button
              type="button"
              className="skills-action-button"
              disabled={disabled}
              onClick={() =>
                onPublication(
                  experience,
                  'archive'
                )
              }
            >

              <Archive
                size={14}
                aria-hidden="true"
              />

              Archive

            </button>
          )}

          {['draft', 'archived'].includes(status) && (
            <button
              type="button"
              className="skills-action-button skills-danger-button"
              disabled={disabled}
              onClick={() =>
                onDelete(experience)
              }
            >

              <Trash2
                size={14}
                aria-hidden="true"
              />

              Delete

            </button>
          )}

        </div>

      </div>

    </article>
  )
}

export default function AdminExperiences() {
  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const [filters, setFilters] =
    useState(INITIAL_FILTERS)

  const [searchDraft, setSearchDraft] =
    useState('')

  const [editor, setEditor] =
    useState(null)

  const [busy, setBusy] =
    useState(false)

  const [needsRefresh, setNeedsRefresh] =
    useState(false)

  const [success, setSuccess] =
    useState('')

  const [error, setError] =
    useState('')

  const requestRef = useRef(null)

  const load = useCallback(
    (signal) =>
      listAdminContent(
        RESOURCE,

        buildExperienceQuery(
          filters,
          experienceOptions.filters
        ),

        signal
      ),

    [filters]
  )

  const query = useAdminQuery(
    load,
    JSON.stringify(filters)
  )

  const locked =
    busy ||
    needsRefresh ||
    !csrfToken

  const resources =
    experienceOptions.filters

  useEffect(() => {
    return () => {
      const request = requestRef.current

      requestRef.current = null

      request?.abort()
    }
  }, [])

  function changeFilter(name, value) {
    setFilters((previous) => ({
      ...previous,

      [name]: value,

      page: 1,
    }))
  }

  function handleSearch(event) {
    event.preventDefault()

    changeFilter(
      'search',
      searchDraft.trim()
    )
  }

  function resetFilters() {
    setSearchDraft('')

    setFilters({
      ...INITIAL_FILTERS,
    })
  }

  function reloadFirstPage() {
    setFilters((previous) => ({
      ...previous,

      page: 1,
    }))

    query.reload()
  }

  function refreshExperiences() {
    if (busy) return

    if (
      editor &&
      !window.confirm(
        'Close the editor and refresh? Unsaved changes will be lost.'
      )
    ) {
      return
    }

    setEditor(null)

    setNeedsRefresh(false)

    setError('')

    query.reload()
  }

  async function runRequest(
    work,

    {
      write = false,
      onSuccess,
    } = {}
  ) {
    if (
      requestRef.current ||
      needsRefresh ||
      !csrfToken
    ) {
      return false
    }

    const controller =
      new AbortController()

    requestRef.current = controller

    setBusy(true)

    setSuccess('')

    setError('')

    try {
      const result = await work(
        controller.signal
      )

      if (
        requestRef.current !== controller
      ) {
        return false
      }

      onSuccess?.(result)

      return true

    } catch (requestError) {
      if (
        requestRef.current !== controller
      ) {
        return false
      }

      setError(
        getContentError(requestError)
      )

      if (
        write &&
        isUncertainContentWrite(
          requestError
        )
      ) {
        setNeedsRefresh(true)
      }

      const status =
        requestError?.response?.status

      if ([401, 403].includes(status)) {
        void refreshSession()
      }

      if (status === 404) {
        query.reload()
      }

      return false

    } finally {
      if (
        requestRef.current === controller
      ) {
        requestRef.current = null

        setBusy(false)
      }
    }
  }

  function openCreate() {
    if (locked || editor) return

    setSuccess('')

    setError('')

    setEditor({
      mode: 'create',
      record: null,
    })
  }

  function openEdit(experience) {
    if (locked || editor) return

    const id =
      experience._id || experience.id

    void runRequest(
      (signal) =>
        getAdminContent(
          RESOURCE,
          id,
          signal
        ),

      {
        onSuccess: (record) => {
          setEditor({
            mode: 'edit',
            record,
          })
        },
      }
    )
  }

  function closeEditor() {
    if (busy) return

    if (
      window.confirm(
        'Close this form? Unsaved changes will be lost.'
      )
    ) {
      setEditor(null)
    }
  }

  async function handleSave(payload) {
    if (!editor || locked) return

    const editing =
      editor.mode === 'edit'

    const id =
      editor.record?._id ||
      editor.record?.id

    await runRequest(
      (signal) =>
        editing
          ? updateAdminContent(
              RESOURCE,
              id,
              payload,
              csrfToken,
              signal
            )
          : createAdminContent(
              RESOURCE,
              payload,
              csrfToken,
              signal
            ),

      {
        write: true,

        onSuccess: () => {
          setEditor(null)

          setSuccess(
            editing
              ? 'Experience updated successfully.'
              : 'Experience created as a draft.'
          )

          if (!editing) {
            resetFilters()
          }

          query.reload()
        },
      }
    )
  }

  function handlePublication(
    experience,
    action
  ) {
    if (locked || editor) return

    const messages = {
      publish:
        `Publish experience at ${experience.company}?`,

      draft:
        `Return experience at ${experience.company} to draft?`,

      archive:
        `Archive experience at ${experience.company}?`,
    }

    if (!window.confirm(messages[action])) {
      return
    }

    const id =
      experience._id || experience.id

    void runRequest(
      (signal) =>
        changeContentPublication(
          RESOURCE,

          id,

          action,

          csrfToken,

          signal
        ),

      {
        write: true,

        onSuccess: () => {
          setSuccess(
            'Experience publication status updated.'
          )

          reloadFirstPage()
        },
      }
    )
  }

  function handleDelete(experience) {
    if (
      locked ||
      editor ||
      experience.publicationStatus === 'published'
    ) {
      return
    }

    if (
      !window.confirm(
        `Permanently delete the experience at "${experience.company}"? This cannot be undone.`
      )
    ) {
      return
    }

    const id =
      experience._id || experience.id

    void runRequest(
      (signal) =>
        deleteAdminContent(
          RESOURCE,

          id,

          csrfToken,

          signal
        ),

      {
        write: true,

        onSuccess: () => {
          setSuccess(
            'Experience deleted successfully.'
          )

          reloadFirstPage()
        },
      }
    )
  }

  const records =
    query.data?.items || []

  const pagination =
    query.data?.pagination

  const currentCount =
    records.filter(
      (experience) =>
        experience.isCurrent === true
    ).length

  const publishedCount =
    records.filter(
      (experience) =>
        experience.publicationStatus === 'published'
    ).length

  return (
    <div className="cms-dashboard skills-manager experience-manager">

      <Link
        to="/admin/dashboard"
        className="cms-link"
      >

        <ArrowLeft
          size={17}
          aria-hidden="true"
        />

        Back to overview

      </Link>

      <div className="cms-page-heading">

        <div>

          <h1>Professional experience</h1>

          <p>
            Manage your internships and career history.
          </p>

        </div>

        <button
          type="button"
          className="skills-primary-button"
          disabled={locked || Boolean(editor)}
          onClick={openCreate}
        >

          <Plus size={19} aria-hidden="true" />

          Add experience

        </button>

      </div>

      {success && (
        <div
          className="skills-alert skills-alert-success"
          role="status"
        >

          <CheckCircle2
            size={19}
            aria-hidden="true"
          />

          {success}

        </div>
      )}

      {error && (
        <div
          className="skills-alert skills-alert-error"
          role="alert"
        >

          <AlertCircle
            size={19}
            aria-hidden="true"
          />

          <div>

            <strong>{error}</strong>

            {needsRefresh && (
              <p>
                Refresh the records before retrying.
              </p>
            )}

          </div>

        </div>
      )}

      {busy && (
        <div
          className="skills-loading-message"
          role="status"
        >

          <LoaderCircle
            size={18}
            className="skills-spinner"
            aria-hidden="true"
          />

          Processing request...

        </div>
      )}

      {query.data && (
        <div className="skills-stat-grid">

          <article className="skills-stat-card">

            <BriefcaseBusiness
              size={23}
              aria-hidden="true"
            />

            <span>Matching experiences</span>

            <strong>
              {pagination?.total ?? records.length}
            </strong>

          </article>

          <article className="skills-stat-card">

            <CalendarDays
              className="skills-stat-green"
              size={23}
              aria-hidden="true"
            />

            <span>Current on this page</span>

            <strong>{currentCount}</strong>

          </article>

          <article className="skills-stat-card">

            <CheckCircle2
              className="skills-stat-green"
              size={23}
              aria-hidden="true"
            />

            <span>Published on this page</span>

            <strong>{publishedCount}</strong>

          </article>

        </div>
      )}

      {editor && (
        <ExperienceForm
          key={
            editor.record?._id ||
            editor.record?.id ||
            'new-experience'
          }
          mode={editor.mode}
          record={editor.record}
          busy={busy}
          disabled={locked}
          onSave={handleSave}
          onCancel={closeEditor}
        />
      )}

      <section className="cms-panel">

        <div className="cms-panel-heading">

          <div>

            <h2>Experience library</h2>

            <p>
              Browse and organize career records.
            </p>

          </div>

          <button
            type="button"
            className="cms-button"
            disabled={busy || query.loading}
            onClick={refreshExperiences}
          >

            <RefreshCw
              size={17}
              aria-hidden="true"
            />

            Refresh

          </button>

        </div>

        <div className="skills-filter-panel">

          <form
            className="skills-search"
            onSubmit={handleSearch}
          >

            <div className="skills-search-input">

              <Search
                size={19}
                aria-hidden="true"
              />

              <input
                type="search"
                aria-label="Search experiences"
                placeholder="Search companies or job titles..."
                value={searchDraft}
                maxLength={resources.searchMaxLength}
                disabled={busy}
                onChange={(event) =>
                  setSearchDraft(event.target.value)
                }
              />

            </div>

            <button
              type="submit"
              className="cms-button"
              disabled={busy}
            >
              Search
            </button>

          </form>

          <div className="skills-filters-grid">

            {resources.employmentTypes.length > 0 && (
              <FilterSelect
                id="experience-type-filter"
                label="Employment type"
                emptyLabel="All types"
                value={filters.employmentType}
                options={resources.employmentTypes}
                disabled={busy}
                onChange={(value) =>
                  changeFilter(
                    'employmentType',
                    value
                  )
                }
              />
            )}

            {resources.workModes.length > 0 && (
              <FilterSelect
                id="experience-mode-filter"
                label="Work mode"
                emptyLabel="All modes"
                value={filters.workMode}
                options={resources.workModes}
                disabled={busy}
                onChange={(value) =>
                  changeFilter(
                    'workMode',
                    value
                  )
                }
              />
            )}

            <FilterSelect
              id="experience-status-filter"
              label="Publication"
              emptyLabel="All statuses"
              value={filters.publicationStatus}
              options={resources.publicationStatuses}
              disabled={busy}
              onChange={(value) =>
                changeFilter(
                  'publicationStatus',
                  value
                )
              }
            />

            {resources.currentSupported && (
              <FilterSelect
                id="experience-current-filter"
                label="Employment status"
                emptyLabel="All experiences"
                value={filters.isCurrent}
                options={[
                  {
                    value: 'true',
                    label: 'Current',
                  },

                  {
                    value: 'false',
                    label: 'Completed',
                  },
                ]}
                disabled={busy}
                onChange={(value) =>
                  changeFilter(
                    'isCurrent',
                    value
                  )
                }
              />
            )}

            {resources.featuredSupported && (
              <FilterSelect
                id="experience-featured-filter"
                label="Featured"
                emptyLabel="All experiences"
                value={filters.featured}
                options={[
                  {
                    value: 'true',
                    label: 'Featured only',
                  },

                  {
                    value: 'false',
                    label: 'Not featured',
                  },
                ]}
                disabled={busy}
                onChange={(value) =>
                  changeFilter(
                    'featured',
                    value
                  )
                }
              />
            )}

            {resources.sorts.length > 0 && (
              <FilterSelect
                id="experience-sort-filter"
                label="Sort by"
                emptyLabel="Default order"
                value={filters.sort}
                options={resources.sorts}
                disabled={busy}
                onChange={(value) =>
                  changeFilter('sort', value)
                }
              />
            )}

          </div>

          <div className="skills-filter-actions">

            <button
              type="button"
              className="cms-button"
              disabled={busy}
              onClick={resetFilters}
            >
              Reset filters
            </button>

          </div>

        </div>

        <DashboardState
          loading={query.loading}
          error={query.error}
          onRetry={query.reload}
        />

        {query.data && (
          <>

            {records.length > 0 ? (
              <div className="experience-record-grid">

                {records.map((experience) => (
                  <ExperienceCard
                    key={`${experience._id || experience.id}-${experience.companyLogoUrl || experience.companyLogo || ''}`}
                    experience={experience}
                    disabled={locked || Boolean(editor)}
                    onEdit={openEdit}
                    onPublication={handlePublication}
                    onDelete={handleDelete}
                  />
                ))}

              </div>
            ) : (
              <div className="skills-empty">

                <BriefcaseBusiness
                  size={42}
                  aria-hidden="true"
                />

                <h3>No experiences found</h3>

                <p>
                  Add an experience or change your filters.
                </p>

                <button
                  type="button"
                  className="skills-primary-button"
                  disabled={locked || Boolean(editor)}
                  onClick={openCreate}
                >

                  <Plus
                    size={17}
                    aria-hidden="true"
                  />

                  Add experience

                </button>

              </div>
            )}

            {pagination && (
              <div className="cms-pagination">

                <button
                  type="button"
                  className="cms-button"
                  disabled={
                    busy ||
                    filters.page <= 1
                  }
                  onClick={() =>
                    setFilters((previous) => ({
                      ...previous,

                      page: previous.page - 1,
                    }))
                  }
                >

                  <ChevronLeft
                    size={17}
                    aria-hidden="true"
                  />

                  Previous

                </button>

                <span>

                  Page {filters.page} of{' '}

                  {Math.max(
                    1,

                    pagination.totalPages || 1
                  )}

                </span>

                <button
                  type="button"
                  className="cms-button"
                  disabled={
                    busy ||
                    filters.page >= pagination.totalPages
                  }
                  onClick={() =>
                    setFilters((previous) => ({
                      ...previous,

                      page: previous.page + 1,
                    }))
                  }
                >

                  Next

                  <ChevronRight
                    size={17}
                    aria-hidden="true"
                  />

                </button>

              </div>
            )}

          </>
        )}

      </section>

    </div>
  )
}