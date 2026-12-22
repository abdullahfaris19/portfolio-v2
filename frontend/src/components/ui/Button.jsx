
import { Link } from 'react-router-dom'

const variants = {
  primary:
    'bg-brand text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)]',

  secondary:
    'border border-[var(--color-border)] bg-transparent text-foreground hover:border-brand hover:text-brand',

  ghost:
    'bg-transparent text-subtle hover:text-brand',
}

function Button({
  children,
  variant = 'primary',
  href,
  to,
  icon: Icon,
  className = '',
  ...props
}) {
  const classes = `
    inline-flex items-center justify-center gap-2
    rounded-xl px-6 py-3 text-sm font-semibold
    transition-all duration-300
    disabled:cursor-not-allowed disabled:opacity-50
    ${variants[variant] || variants.primary}
    ${className}
  `

  const content = (
    <>
      {children}

      {Icon && (
        <Icon size={18} aria-hidden="true" />
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      {...props}
    >
      {content}
    </button>
  )
}

export default Button
