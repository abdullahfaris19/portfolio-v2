import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AdminProjectMedia from '../pages/admin/projects/AdminProjectMedia'

// Layouts
import PublicLayout from '../layouts/PublicLayout'
import AdminAuthLayout from '../layouts/AdminAuthLayout'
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
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminContentPreview from '../pages/admin/AdminContentPreview'

// Project management
import AdminProjects from '../pages/admin/projects/AdminProjects'
import AdminProjectEditor from '../pages/admin/projects/AdminProjectEditor'

// Authentication guards
import RequireAdmin from '../components/auth/RequireAdmin'
import GuestOnly from '../components/auth/GuestOnly'

function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC ROUTES */}

      <Route element={<PublicLayout />}>

        <Route
          index
          element={<Home />}
        />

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

      {/* DEVELOPMENT PREVIEW */}

      {import.meta.env.DEV && (
        <Route
          path="/design-preview"
          element={<DesignPreview />}
        />
      )}

      {/* ADMIN AUTHENTICATION */}

      <Route
        path="/admin"
        element={<AdminAuthLayout />}
      >

        <Route element={<GuestOnly />}>

          <Route
            path="login"
            element={<AdminLogin />}
          />

        </Route>

        {/* PROTECTED ADMIN ROUTES */}

        <Route element={<RequireAdmin />}>

          <Route element={<AdminLayout />}>

            <Route
              index
              element={
                <Navigate
                  to="/admin/dashboard"
                  replace
                />
              }
            />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            {/* PROJECT MANAGEMENT */}

            <Route
              path="projects"
              element={<AdminProjects />}
            />

            <Route
              path="projects/new"
              element={
                <AdminProjectEditor mode="create" />
              }
            />

            <Route
              path="projects/:id/edit"
              element={
                <AdminProjectEditor mode="edit" />
              }
            />

            <Route
  path="projects/:id/media"
  element={<AdminProjectMedia />}
/>

            {/* EXISTING CONTENT MODULES */}

            <Route
              path="skills"
              element={
                <AdminContentPreview
                  key="skills"
                  resource="skills"
                />
              }
            />

            <Route
              path="experiences"
              element={
                <AdminContentPreview
                  key="experiences"
                  resource="experiences"
                />
              }
            />

            <Route
              path="educations"
              element={
                <AdminContentPreview
                  key="educations"
                  resource="educations"
                />
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to="/admin/dashboard"
                  replace
                />
              }
            />

          </Route>

        </Route>

      </Route>

    </Routes>
  )
}

export default AppRoutes