
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react'

function CaseStudyPagination({
  previous,
  next,
}) {
  return (
    <nav
      className="case-pagination"
      aria-label="Other project case studies"
    >

      <div className="case-pagination-grid">

        {previous ? (

          <Link
            to={`/projects/${previous.slug}`}
            className="case-pagination-card"
          >

            <ArrowLeft
              size={23}
              aria-hidden="true"
            />

            <div>
              <span>Previous project</span>
              <h3>{previous.title}</h3>
            </div>

          </Link>

        ) : <div />}

        {next ? (

          <Link
            to={`/projects/${next.slug}`}
            className="case-pagination-card case-pagination-next"
          >

            <div>
              <span>Next project</span>
              <h3>{next.title}</h3>
            </div>

            <ArrowRight
              size={23}
              aria-hidden="true"
            />

          </Link>

        ) : <div />}

      </div>

      <Link
        to="/projects"
        className="case-button case-button-secondary case-all-projects"
      >
        <LayoutGrid
          size={18}
          aria-hidden="true"
        />
        View all projects
      </Link>

    </nav>
  )
}

export default CaseStudyPagination
