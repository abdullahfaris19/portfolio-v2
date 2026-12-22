
function StatusBadge({
  children = 'Open to opportunities',
}) {
  return (
    <div className="
      inline-flex items-center gap-3
      rounded-full
      border border-[var(--color-border)]
      bg-panel
      px-4 py-2
      font-mono text-xs text-brand
    ">
      <span
        className="status-dot"
        aria-hidden="true"
      />

      <span>{children}</span>
    </div>
  )
}

export default StatusBadge
