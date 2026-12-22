
import { Home, ArrowRight } from 'lucide-react'

import Button from '../../components/ui/Button'

function NotFound() {
  return (
    <section className="site-container flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">

      <p className="gradient-text font-display text-8xl font-bold md:text-[160px]">
        404
      </p>

      <h1 className="mt-4 text-3xl md:text-5xl">
        Page Not Found
      </h1>

      <p className="mt-5 max-w-md text-subtle">
        The page or project you are looking for
        does not exist or may have been moved.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">

        <Button to="/" icon={Home}>
          Back to Home
        </Button>

        <Button
          to="/projects"
          variant="secondary"
          icon={ArrowRight}
        >
          Explore Projects
        </Button>

      </div>

    </section>
  )
}

export default NotFound
