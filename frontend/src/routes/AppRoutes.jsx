
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

// Layouts
import PublicLayout from '../layouts/PublicLayout'
import AdminLayout from '../layouts/AdminLayout'

// Public pages
import Home from '../pages/public/Home'
import Projects from '../pages/public/Projects'
import About from '../pages/public/About'
import ProjectDetails from '../pages/public/ProjectDetails'
import NotFound from '../pages/public/NotFound'
import DesignPreview from '../pages/public/DesignPreview'

// Admin pages
import AdminLogin from '../pages/admin/AdminLogin'

function AppRoutes() {
  return (
    <Routes>

      {/* Public routes */}
      <Route element={<PublicLayout />}>

        <Route index element={<Home />} />

        <Route
          path="projects"
          element={<Projects />}
        />

        <Route
          path="projects/:slug"
          element={<ProjectDetails />}
        />

        <Route
          path="about"
          element={<About />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Route>

      {/* Development-only design preview */}
      {import.meta.env.DEV && (
        <Route
          path="/design-preview"
          element={<DesignPreview />}
        />
      )}

      {/* Admin routes */}
      <Route
        path="/admin"
        element={<AdminLayout />}
      >

        <Route
          index
          element={<Navigate to="login" replace />}
        />

        <Route
          path="login"
          element={<AdminLogin />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Route>

    </Routes>
  )
}

export default AppRoutes
