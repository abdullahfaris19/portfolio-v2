import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Link,
} from 'react-router-dom'

import {
  ArrowLeft,
  Plus,
  Search,
  RefreshCw,
  Code2,
  CheckCircle2,
  FileText,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Archive,
  Trash2,
  Star,
  LoaderCircle,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'

import useAdminQuery from '../../../hooks/useAdminQuery'

import DashboardState from '../../../components/admin/DashboardState'

import PublicationBadge from '../../../components/admin/PublicationBadge'

import SkillForm from '../../../components/admin/skills/SkillForm'

import skillOptions from '../../../config/skillOptions.json'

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
  buildSkillQuery,
  formatSkillLabel,
  getSkillColor,
  getSafeSkillUrl,
} from '../../../utils/skillForm'

const RESOURCE = 'skills'

const INITIAL_FILTERS = {
  search: '',
  category: '',
  level: '',
  publicationStatus: '',
  featured: '',
  sort: '',
  page: 1,
}

function FilterSelect({
  id,
  label,
  value,
  options,
  disabled,
  emptyLabel,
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

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {formatSkillLabel(option)}
          </option>
        ))}

      </select>

    </div>
  )
}

function SkillIdentity({ skill }) {
  const iconUrl =
    getSafeSkillUrl(skill.iconUrl)

  const color =
    getSkillColor(skill.color)

  const [imageFailed, setImageFailed] =
    useState(false)

  return (
    <div className="skills-identity">

      <div
        className="skills-technology-icon"
        style={{ color }}
        aria-hidden="true"
      >

        {iconUrl && !imageFailed ? (
          <img
            src={iconUrl}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setImageFailed(true)
            }
          />
        ) : (
          <Code2 size={23} />
        )}

      </div>

      <div className="skills-record-name">

        <strong>{skill.name}</strong>

        {skill.slug && (
          <small>{skill.slug}</small>
        )}

      </div>

    </div>
  )
}

function SkillActions({
  skill,
  disabled,
  onEdit,
  onPublication,
  onDelete,
}) {
  const status = skill.publicationStatus

  return (
    <div
      className="skills-row-actions"
      aria-label={`Actions for ${skill.name}`}
    >

      {status !== 'archived' && (
        <button
          type="button"
          className="skills-action-button"
          disabled={disabled}
          aria-label={`Edit ${skill.name}`}
          onClick={() => onEdit(skill)}
        >

          <Pencil size={14} aria-hidden="true" />

          Edit

        </button>
      )}

      {status === 'draft' && (
        <button
          type="button"
          className="skills-action-button"
          disabled={disabled}
          aria-label={`Publish ${skill.name}`}
          onClick={() =>
            onPublication(skill, 'publish')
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
          aria-label={`Return ${skill.name} to draft`}
          onClick={() =>
            onPublication(skill, 'draft')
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
          aria-label={`Archive ${skill.name}`}
          onClick={() =>
            onPublication(skill, 'archive')
          }
        >

          <Archive size={14} aria-hidden="true" />

          Archive

        </button>
      )}

      {['draft', 'archived'].includes(status) && (
        <button
          type="button"
          className="skills-action-button skills-danger-button"
          disabled={disabled}
          aria-label={`Delete ${skill.name}`}
          onClick={() => onDelete(skill)}
        >

          <Trash2 size={14} aria-hidden="true" />

          Delete

        </button>
      )}

    </div>
  )
}

export default function AdminSkills() {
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

        buildSkillQuery(
          filters,
          skillOptions.filters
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

  function refreshSkills() {
    if (busy) return

    if (
      editor &&
      !window.confirm(
        'Close the editor and refresh the skills list? Unsaved changes will be lost.'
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
      onSuccess,

      write = false,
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
    setError('')
    setSuccess('')

    try {
      const result = await work(
        controller.signal
      )

      if (requestRef.current !== controller) {
        return false
      }

      onSuccess?.(result)

      return true

    } catch (requestError) {
      if (requestRef.current !== controller) {
        return false
      }

      setError(
        getContentError(requestError)
      )

      if (
        write &&
        isUncertainContentWrite(requestError)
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
      if (requestRef.current === controller) {
        requestRef.current = null

        setBusy(false)
      }
    }
  }

  function openCreate() {
    if (locked || editor) return

    setError('')
    setSuccess('')

    setEditor({
      mode: 'create',
      record: null,
    })
  }

  function openEdit(skill) {
    if (locked || editor) return

    const id = skill._id || skill.id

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
              ? 'Skill updated successfully.'
              : 'Skill created as a draft.'
          )

          if (!editing) {
            resetFilters()
          }

          query.reload()
        },
      }
    )
  }

  function handlePublication(skill, action) {
    if (locked || editor) return

    const messages = {
      publish:
        `Publish ${skill.name}?`,

      draft:
        `Return ${skill.name} to draft?`,

      archive:
        `Archive ${skill.name}?`,
    }

    if (!window.confirm(messages[action])) {
      return
    }

    const id = skill._id || skill.id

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
            'Skill publication status updated.'
          )

          setFilters((previous) => ({
            ...previous,

            page: 1,
          }))

          query.reload()
        },
      }
    )
  }

  function handleDelete(skill) {
    if (
      locked ||
      editor ||
      skill.publicationStatus === 'published'
    ) {
      return
    }

    const confirmed = window.confirm(
      `Permanently delete "${skill.name}"? This cannot be undone.`
    )

    if (!confirmed) return

    const id = skill._id || skill.id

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
            'Skill deleted successfully.'
          )

          setFilters((previous) => ({
            ...previous,

            page: 1,
          }))

          query.reload()
        },
      }
    )
  }

  const records =
    query.data?.items || []

  const pagination =
    query.data?.pagination

  const publishedOnPage = records.filter(
    (record) =>
      record.publicationStatus === 'published'
  ).length

  const draftsOnPage = records.filter(
    (record) =>
      record.publicationStatus === 'draft'
  ).length

  return (
    <div className="cms-dashboard skills-manager">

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

          <h1>Technical skills</h1>

          <p>
            Manage the technologies and professional
            capabilities in your portfolio.
          </p>

        </div>

        <button
          type="button"
          className="skills-primary-button"
          disabled={locked || Boolean(editor)}
          onClick={openCreate}
        >

          <Plus size={19} aria-hidden="true" />

          Add skill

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

            <Code2
              size={23}
              aria-hidden="true"
            />

            <span>Matching skills</span>

            <strong>
              {pagination?.total ?? records.length}
            </strong>

          </article>

          <article className="skills-stat-card">

            <CheckCircle2
              size={23}
              aria-hidden="true"
              className="skills-stat-green"
            />

            <span>Published on this page</span>

            <strong>{publishedOnPage}</strong>

          </article>

          <article className="skills-stat-card">

            <FileText
              size={23}
              aria-hidden="true"
              className="skills-stat-amber"
            />

            <span>Drafts on this page</span>

            <strong>{draftsOnPage}</strong>

          </article>

        </div>
      )}

      {editor && (
        <SkillForm
          key={
            editor.record?._id ||
            editor.record?.id ||
            'new-skill'
          }
          mode={editor.mode}
          record={editor.record}
          busy={busy}
          disabled={locked}
          onSave={handleSave}
          onCancel={closeEditor}
        />
      )}

      {/* Search and filtering */}

      <section className="cms-panel">

        <div className="cms-panel-heading">

          <div>

            <h2>Skills library</h2>

            <p>
              Search, filter and organize your skill records.
            </p>

          </div>

          <button
            type="button"
            className="cms-button"
            disabled={busy || query.loading}
            onClick={refreshSkills}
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
                aria-label="Search skills"
                placeholder="Search skills..."
                value={searchDraft}
                maxLength={
                  skillOptions.filters.searchMaxLength
                }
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

            <FilterSelect
              id="skill-category-filter"
              label="Category"
              emptyLabel="All categories"
              value={filters.category}
              options={
                skillOptions.filters.categories
              }
              disabled={busy}
              onChange={(value) =>
                changeFilter('category', value)
              }
            />

            <FilterSelect
              id="skill-level-filter"
              label="Proficiency"
              emptyLabel="All levels"
              value={filters.level}
              options={
                skillOptions.filters.levels
              }
              disabled={busy}
              onChange={(value) =>
                changeFilter('level', value)
              }
            />

            <FilterSelect
              id="skill-status-filter"
              label="Publication"
              emptyLabel="All statuses"
              value={filters.publicationStatus}
              options={
                skillOptions.filters.publicationStatuses
              }
              disabled={busy}
              onChange={(value) =>
                changeFilter('publicationStatus', value)
              }
            />

            {skillOptions.filters.sorts.length > 0 && (
              <FilterSelect
                id="skill-sort-filter"
                label="Sort by"
                emptyLabel="Default order"
                value={filters.sort}
                options={
                  skillOptions.filters.sorts
                }
                disabled={busy}
                onChange={(value) =>
                  changeFilter('sort', value)
                }
              />
            )}

            {skillOptions.filters.featuredSupported && (
              <div className="skills-field">

                <label htmlFor="skill-featured-filter">
                  Featured
                </label>

                <select
                  id="skill-featured-filter"
                  value={filters.featured}
                  disabled={busy}
                  onChange={(event) =>
                    changeFilter(
                      'featured',
                      event.target.value
                    )
                  }
                >

                  <option value="">All skills</option>

                  <option value="true">
                    Featured only
                  </option>

                  <option value="false">
                    Not featured
                  </option>

                </select>

              </div>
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

        {/* API loading and errors */}

        <DashboardState
          loading={query.loading}
          error={query.error}
          onRetry={query.reload}
        />

        {query.data && (
          <>

            {records.length === 0 ? (
              <div className="skills-empty">

                <Code2
                  size={42}
                  aria-hidden="true"
                />

                <h3>No skills found</h3>

                <p>
                  Add a new skill or change your search filters.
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

                  Add skill

                </button>

              </div>

            ) : (
              <div className="cms-table-wrap">

                <table className="cms-table skills-table">

                  <thead>
                    <tr>
                      <th scope="col">Skill</th>
                      <th scope="col">Category</th>
                      <th scope="col">Proficiency</th>
                      <th scope="col">Featured</th>
                      <th scope="col">Order</th>
                      <th scope="col">Publication</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {records.map((skill) => (
                      <tr key={skill._id || skill.id}>

                        <td>

                          <SkillIdentity
                            key={skill.iconUrl || skill.name}
                            skill={skill}
                          />

                        </td>

                        <td>
                          {formatSkillLabel(skill.category)}
                        </td>

                        <td>

                          <span className="skills-level-badge">
                            {formatSkillLabel(skill.level)}
                          </span>

                        </td>

                        <td>

                          {skill.featured ? (
                            <span className="skills-featured">

                              <Star
                                size={16}
                                aria-hidden="true"
                              />

                              Yes

                            </span>
                          ) : (
                            <span className="skills-muted">
                              No
                            </span>
                          )}

                        </td>

                        <td>
                          {skill.displayOrder ?? 0}
                        </td>

                        <td>

                          <PublicationBadge
                            status={
                              skill.publicationStatus
                            }
                          />

                        </td>

                        <td>

                          <SkillActions
                            skill={skill}
                            disabled={
                              locked ||
                              Boolean(editor)
                            }
                            onEdit={openEdit}
                            onPublication={
                              handlePublication
                            }
                            onDelete={handleDelete}
                          />

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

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