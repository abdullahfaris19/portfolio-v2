
import { Link } from 'react-router-dom'

function BrandLogo({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Abdullah Faris — Home"
      className="brand-logo group"
    >

      {/* Custom AF monogram */}
      <div className="brand-symbol">

        <svg
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
          className="brand-monogram"
        >
          <g
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Letter A */}
            <path d="M17 72L39 27L61 72" />
            <path d="M26 54H52" />

            {/* Letter F */}
            <path d="M63 72V27H84" />
            <path d="M63 46H80" />
          </g>
        </svg>

      </div>

      {/* Personal brand name */}
      <div className="brand-identity">

        <span className="brand-name">
          Abdullah <span>Faris</span>
        </span>

        <span className="brand-tagline">
          Software Developer
        </span>

      </div>

    </Link>
  )
}

export default BrandLogo
