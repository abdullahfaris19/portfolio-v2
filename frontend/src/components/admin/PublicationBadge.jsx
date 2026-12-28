const statusLabels = {
  published: 'Published',
  draft: 'Draft',
  archived: 'Archived',
}

export default function PublicationBadge({
  status,
}) {
  const safeStatus =
    Object.hasOwn(statusLabels, status)
      ? status
      : 'other'

  return (
    <span
      className={`cms-status-badge cms-status-${safeStatus}`}
    >
      <span aria-hidden="true" />

      {statusLabels[safeStatus] || 'Other'}
    </span>
  )
}