import { useCallback } from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  ArrowLeft,
  Archive,
} from 'lucide-react'

import ProjectForm from '../../../components/admin/projects/ProjectForm'

import DashboardState from '../../../components/admin/DashboardState'

import PublicationBadge from '../../../components/admin/PublicationBadge'

import useAdminQuery from '../../../hooks/useAdminQuery'

import {
  getAdminProject,
} from '../../../services/projectAdminService'

function CreateProjectEditor() {
  return (
    <div className="cms-dashboard project-manager">

      <div className="cms-page-heading">
        <div>
          <h1>New project</h1>

          <p>
            Add a new project to your portfolio database.
          </p>
        </div>

        <PublicationBadge status="draft" />
      </div>

      <ProjectForm key="new-project" />

    </div>
  )
}

function EditProjectEditor() {
  const { id } = useParams()

  const load = useCallback(
    signal => getAdminProject(id, signal),
    [id]
  )

  const query = useAdminQuery(load, id)

  const project = query.data

  return (
    <div className="cms-dashboard project-manager">

      <div className="cms-page-heading">

        <div>
          <h1>Edit project</h1>

          <p>
            {project?.title || 'Manage project information'}
          </p>
        </div>

        {project && (
          <PublicationBadge
            status={project.publicationStatus}
          />
        )}

      </div>

      <DashboardState
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
      />

      {query.error && (
        <Link
          to="/admin/projects"
          className="cms-link"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to projects
        </Link>
      )}

      {project && (
        project.publicationStatus === 'archived' ? (
          <section className="cms-panel cms-empty">

            <Archive size={40} aria-hidden="true" />

            <h2>This project is archived</h2>

            <p>
              Return it to draft from the project list
              before editing.
            </p>

            <Link
              to="/admin/projects"
              className="project-button project-button-primary"
            >
              Back to projects
            </Link>

          </section>
        ) : (
          <ProjectForm
            key={`${id}:${project.updatedAt || ''}`}
            project={project}
          />
        )
      )}

    </div>
  )
}

export default function AdminProjectEditor({
  mode = 'create',
}) {
  return mode === 'edit'
    ? <EditProjectEditor />
    : <CreateProjectEditor />
}