import { lazy } from 'react'

import RouteBoundary from './RouteBoundary.jsx'
import RoutePreloader from './RoutePreloader.jsx'
import { routeLoaders } from './routeLoaders.js'

import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'



import {
  USE_API_PROJECTS,
} from '../config/projectContent'

// Layouts
import PublicLayout from '../layouts/PublicLayout'

// Public pages

// Admin pages


// Project management

// Authentication guards
import RequireAdmin from '../components/auth/RequireAdmin'
import GuestOnly from '../components/auth/GuestOnly'

const AdminProjectMedia = lazy(routeLoaders.AdminProjectMedia)
const AdminSkills = lazy(routeLoaders.AdminSkills)
const AdminExperiences = lazy(routeLoaders.AdminExperiences)
const AdminEducations = lazy(routeLoaders.AdminEducations)
const ApiProjectPreviewPage = lazy(routeLoaders.ApiProjectPreviewPage)
const AdminAuthLayout = lazy(routeLoaders.AdminAuthLayout)
const AdminLayout = lazy(routeLoaders.AdminLayout)
const Home = lazy(routeLoaders.Home)
const Projects = lazy(routeLoaders.Projects)
const About = lazy(routeLoaders.About)
const ProjectDetails = lazy(routeLoaders.ProjectDetails)
const NotFound = lazy(routeLoaders.NotFound)
const DesignPreview = import.meta.env.DEV ? lazy(routeLoaders.DesignPreview) : null
const AdminLogin = lazy(routeLoaders.AdminLogin)
const AdminDashboard = lazy(routeLoaders.AdminDashboard)
const AdminProjects = lazy(routeLoaders.AdminProjects)
const AdminProjectEditor = lazy(routeLoaders.AdminProjectEditor)

function AppRoutes() {
  return (
    <RouteBoundary scope="app">
      <RoutePreloader />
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
  element={
    USE_API_PROJECTS
      ? <ApiProjectPreviewPage />
      : <ProjectDetails />
  }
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
  element={<AdminSkills />}
/>

            <Route
  path="experiences"
  element={<AdminExperiences />}
/>

            <Route
  path="educations"
  element={<AdminEducations />}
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
    </RouteBoundary>
  )
}

export default AppRoutes