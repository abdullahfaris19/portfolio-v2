
const statusClasses = {
  'In Development': 'development',
  'Completed': 'completed',
  'Prototype': 'prototype',
  'Academic Project': 'academic',
  'Live': 'live',
}

function ProjectStatus({ status }) {
  const variant =
    statusClasses[status] || 'default'

  return (
    <span
      className={`project-status project-status-${variant}`}
    >

      <span
        className="project-status-dot"
        aria-hidden="true"
      />

      {status || 'Project'}

    </span>
  )
}

export default ProjectStatus
