import RouteBoundary from '../routes/RouteBoundary.jsx'
import { Outlet } from 'react-router-dom'

import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

import ScrollProgress from '../components/motion/ScrollProgress'
import BackToTop from '../components/motion/BackToTop'
import PageTransition from '../components/motion/PageTransition'

import useScrollProgress from '../hooks/useScrollProgress'

function PublicLayout() {
  const { progress, scrollY } = useScrollProgress()

  return (
    <div className="flex min-h-screen flex-col bg-page text-foreground">

      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()

          document
            .getElementById('main-content')
            ?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand focus:p-3 focus:text-[var(--color-on-accent)]"
      >
        Skip to main content
      </a>

        <ScrollProgress progress={progress} />
      <Header />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 outline-none"
      >
        <RouteBoundary
  scope="public"
  resetOnPath
>
  <PageTransition>
    <Outlet />
  </PageTransition>
</RouteBoundary>
      </main>

      <Footer />

<BackToTop
  progress={progress}
  scrollY={scrollY}
/>

    </div>
  )
}

export default PublicLayout
