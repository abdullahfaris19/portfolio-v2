import { createRouteLoader } from './routeLoading.js'

export const routeLoaders = Object.freeze({
  AdminProjectMedia: createRouteLoader(() => import('../pages/admin/projects/AdminProjectMedia')),
  AdminSkills: createRouteLoader(() => import('../pages/admin/skills/AdminSkills')),
  AdminExperiences: createRouteLoader(() => import('../pages/admin/experiences/AdminExperiences')),
  AdminEducations: createRouteLoader(() => import('../pages/admin/educations/AdminEducations')),
  ApiProjectPreviewPage: createRouteLoader(() => import('../pages/public/ApiProjectPreviewPage')),
  AdminAuthLayout: createRouteLoader(() => import('../layouts/AdminAuthLayout')),
  AdminLayout: createRouteLoader(() => import('../layouts/AdminLayout')),
  Home: createRouteLoader(() => import('../pages/public/Home')),
  Projects: createRouteLoader(() => import('../pages/public/Projects')),
  About: createRouteLoader(() => import('../pages/public/About')),
  ProjectDetails: createRouteLoader(() => import('../pages/public/ProjectDetails')),
  NotFound: createRouteLoader(() => import('../pages/public/NotFound')),
  DesignPreview: import.meta.env.DEV ? createRouteLoader(() => import('../pages/public/DesignPreview')) : null,
  AdminLogin: createRouteLoader(() => import('../pages/admin/AdminLogin')),
  AdminDashboard: createRouteLoader(() => import('../pages/admin/AdminDashboard')),
  AdminProjects: createRouteLoader(() => import('../pages/admin/projects/AdminProjects')),
  AdminProjectEditor: createRouteLoader(() => import('../pages/admin/projects/AdminProjectEditor')),
})
