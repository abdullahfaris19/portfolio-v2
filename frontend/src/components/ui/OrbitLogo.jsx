import '../../styles/orbit-logo.css'

export default function OrbitLogo({
  compact = false,
  className = '',
}) {
  const classes = [
    'af-code-orbit',
    compact && 'af-code-orbit--compact',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className={classes}
      aria-hidden="true"
    >
      {/* Emerald outer circle */}

      <span className="af-code-orbit__outline" />

      {/* Clockwise orbital ring */}

      <span className="af-code-orbit__ring af-code-orbit__ring--primary">
        <span className="af-code-orbit__particle" />
      </span>

      {/* Counterclockwise orbital ring */}

      <span className="af-code-orbit__ring af-code-orbit__ring--secondary">
        <span className="af-code-orbit__particle af-code-orbit__particle--secondary" />
      </span>

      {/* Stationary coding symbol */}

      <span className="af-code-orbit__core">
        <svg
          className="af-code-orbit__glyph"
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <path d="M14 12L6 20L14 28" />

          <path d="M26 12L34 20L26 28" />

          <path d="M24 8L16 32" />
        </svg>
      </span>
    </span>
  )
}