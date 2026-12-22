
function SectionHeading({
  label,
  title,
  highlight,
  description,
  align = 'left',
}) {
  return (
    <div
      className={`mb-12 ${
        align === 'center'
          ? 'mx-auto max-w-3xl text-center'
          : 'max-w-3xl'
      }`}
    >
      {label && (
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-brand">
          {label}
        </p>
      )}

      <h2 className="text-3xl leading-tight md:text-5xl">
        {title}

        {highlight && (
          <span className="gradient-text">
            {' '}{highlight}
          </span>
        )}
      </h2>

      {description && (
        <p className="mt-5 text-base text-subtle md:text-lg">
          {description}
        </p>
      )}
    </div>
  )
}

export default SectionHeading
