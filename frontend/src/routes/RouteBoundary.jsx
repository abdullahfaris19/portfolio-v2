import {
  Component,
  Suspense,
  useLayoutEffect,
} from 'react'

import {
  Link,
  useLocation,
} from 'react-router-dom'

import {
  matchPublicRoute,
} from './routeLoading.js'

import '../styles/route-loading.css'

/**
 * Reusable skeleton element.
 */
function SkeletonBar({
  className = '',
}) {
  return (
    <div
      className={
        `route-skeleton-block ${className}`
      }
    />
  )
}

/**
 * Home page skeleton.
 */
function HomeSkeleton() {
  return (
    <div className="route-skeleton-hero">
      <div className="route-skeleton-stack">

        <SkeletonBar className="route-sk-short" />

        <SkeletonBar className="route-sk-heading" />

        <SkeletonBar className="route-sk-heading route-sk-medium" />

        <SkeletonBar />

        <SkeletonBar className="route-sk-medium" />

        <SkeletonBar className="route-sk-short" />

        <div className="route-skeleton-actions">
          <SkeletonBar />
          <SkeletonBar />
        </div>

      </div>

      <div className="route-skeleton-scene route-skeleton-block">
        <div className="route-skeleton-orbit" />
        <div className="route-skeleton-core" />
      </div>
    </div>
  )
}

/**
 * Project gallery skeleton.
 */
function ProjectsSkeleton() {
  return (
    <>
      <div className="route-skeleton-stack">
        <SkeletonBar className="route-sk-heading route-sk-medium" />

        <SkeletonBar className="route-sk-medium" />
      </div>

      <div className="route-skeleton-filters">
        <SkeletonBar />
        <SkeletonBar />
        <SkeletonBar />
      </div>

      <div className="route-skeleton-grid">
        {Array.from(
          { length: 4 },
          (_, index) => (
            <div
              className="route-skeleton-card"
              key={index}
            >
              <SkeletonBar className="route-sk-image" />

              <div className="route-skeleton-card-body">
                <SkeletonBar className="route-sk-medium" />

                <SkeletonBar />

                <SkeletonBar className="route-sk-short" />
              </div>
            </div>
          )
        )}
      </div>
    </>
  )
}

/**
 * About and case-study skeleton.
 */
function ArticleSkeleton({
  caseStudy = false,
}) {
  return (
    <div className="route-skeleton-stack">

      <SkeletonBar className="route-sk-short" />

      <SkeletonBar className="route-sk-heading route-sk-medium" />

      <SkeletonBar />

      <SkeletonBar className="route-sk-medium" />

      {caseStudy && (
        <SkeletonBar className="route-sk-banner" />
      )}

      <div className="route-skeleton-grid route-skeleton-grid-two">
        {Array.from(
          { length: 4 },
          (_, index) => (
            <div
              className="route-skeleton-card route-skeleton-card-body"
              key={index}
            >
              <SkeletonBar className="route-sk-short" />

              <SkeletonBar />

              <SkeletonBar className="route-sk-medium" />

              <SkeletonBar />
            </div>
          )
        )}
      </div>

    </div>
  )
}

/**
 * Admin page skeleton.
 */
function AdminSkeleton() {
  return (
    <>
      <SkeletonBar className="route-sk-heading route-sk-medium" />

      <div className="route-skeleton-grid">
        {Array.from(
          { length: 4 },
          (_, index) => (
            <div
              className="route-skeleton-card route-skeleton-card-body"
              key={index}
            >
              <SkeletonBar className="route-sk-short" />

              <SkeletonBar className="route-sk-heading" />
            </div>
          )
        )}
      </div>

      <div className="route-skeleton-card route-skeleton-card-body">
        {Array.from(
          { length: 6 },
          (_, index) => (
            <SkeletonBar
              key={index}
              className="route-sk-table-row"
            />
          )
        )}
      </div>
    </>
  )
}

/**
 * Accessible loading fallback.
 */
export function RouteSkeleton({
  pathname,
  scope = 'public',
}) {
  const routeName =
    matchPublicRoute(pathname)

  let content

  if (
    scope === 'admin' ||
    pathname.startsWith('/admin')
  ) {
    content = <AdminSkeleton />

  } else if (routeName === 'Home') {
    content = <HomeSkeleton />

  } else if (routeName === 'Projects') {
    content = <ProjectsSkeleton />

  } else {
    content = (
      <ArticleSkeleton
        caseStudy={
          routeName === 'ProjectDetails'
        }
      />
    )
  }

  return (
    <section
      className="route-loading-shell"
      role="status"
      aria-live="polite"
    >
      <span className="route-loading-sr-only">
        Loading page. Please wait.
      </span>

      <div
        className="route-skeleton-content"
        aria-hidden="true"
      >
        {content}
      </div>
    </section>
  )
}

/**
 * Visible route-level error recovery.
 */
class RouteLoadErrorBoundary extends Component {
  constructor(props) {
    super(props)

    this.state = {
      failed: false,
      resetKey: props.resetKey,
    }
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    }
  }

  static getDerivedStateFromProps(
    props,
    state
  ) {
    if (
      props.resetKey !== state.resetKey
    ) {
      return {
        failed: false,
        resetKey: props.resetKey,
      }
    }

    return null
  }

  render() {
    if (this.state.failed) {
      return (
        <section
          className="route-error-shell"
          role="alert"
        >
          <div className="route-error-icon">
            !
          </div>

          <h2>
            This page could not load
          </h2>

          <p>
            A connection problem or application
            update may have interrupted loading.
            Please check your connection and reload.
          </p>

          <div className="route-error-actions">
            <button
              type="button"
              onClick={() => {
                window.location.reload()
              }}
            >
              Reload page
            </button>

            <Link to="/">
              Return home
            </Link>
          </div>

        </section>
      )
    }

    return this.props.children
  }
}

/**
 * Notify the existing scroll-restoration system after
 * the lazy-loaded route has committed.
 */
function RouteReady({
  pathname,
  locationKey,
}) {
  useLayoutEffect(() => {
    const frameId =
      window.requestAnimationFrame(() => {
        window.dispatchEvent(
          new CustomEvent(
            'portfolio:route-ready',
            {
              detail: {
                pathname,
                key: locationKey,
              },
            }
          )
        )
      })

    return () => {
      window.cancelAnimationFrame(frameId)
    }

  }, [pathname, locationKey])

  return null
}

/**
 * Shared Suspense and error boundary.
 */
export default function RouteBoundary({
  children,
  scope = 'app',
  resetOnPath = false,
}) {
  const {
    pathname,
    key,
  } = useLocation()

  return (
    <RouteLoadErrorBoundary
      resetKey={pathname}
    >
      <Suspense
        key={
          resetOnPath
            ? pathname
            : 'application-shell'
        }
        fallback={
          <RouteSkeleton
            pathname={pathname}
            scope={scope}
          />
        }
      >
        {children}

        {scope !== 'app' && (
          <RouteReady
            pathname={pathname}
            locationKey={key}
          />
        )}
      </Suspense>
    </RouteLoadErrorBoundary>
  )
}