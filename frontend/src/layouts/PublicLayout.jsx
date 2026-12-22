
import { Outlet } from 'react-router-dom'

import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

function PublicLayout() {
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

      <Header />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 outline-none"
      >
        <Outlet />
      </main>

      <Footer />

    </div>
  )
}

export default PublicLayout
