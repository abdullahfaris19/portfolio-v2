
import { Link } from 'react-router-dom'

function BrandLogo({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Faris Dev — Home"
      className="group inline-flex shrink-0 items-center gap-3"
    >

      <div className="brand-symbol">

        <span>F.</span>

      </div>

      <span className="font-display text-lg font-bold tracking-tight sm:text-xl">

        FARIS<span className="text-brand">.DEV</span>

      </span>

    </Link>
  )
}

export default BrandLogo
