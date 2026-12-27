import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

import {
  projectService,
} from '../services/projectService.js'

export function createProjectController(
  service = projectService
) {
  function respond(
    res,
    statusCode,
    data,
    message
  ) {
    return res.status(statusCode).json(
      new ApiResponse(
        statusCode,
        data,
        message
      )
    )
  }

  // ======================================
  // PUBLIC CONTROLLERS
  // ======================================

  const getProjects = asyncHandler(
    async (req, res) => {
      const result = await service.listProjects(
        req.validated.query,
        true
      )

      return respond(
        res,
        200,
        result,
        'Projects retrieved successfully.'
      )
    }
  )

  const getFeaturedProjects = asyncHandler(
    async (req, res) => {
      const projects =
        await service.getFeaturedProjects(
          req.validated.query.limit
        )

      return respond(
        res,
        200,
        projects,
        'Featured projects retrieved successfully.'
      )
    }
  )

  const getProjectBySlug = asyncHandler(
    async (req, res) => {
      const project =
        await service.getProjectBySlug(
          req.validated.params.slug
        )

      return respond(
        res,
        200,
        project,
        'Project retrieved successfully.'
      )
    }
  )

  // ======================================
  // ADMIN CONTROLLERS
  // ======================================

  const getAdminProjects = asyncHandler(
    async (req, res) => {
      const result = await service.listProjects(
        req.validated.query,
        false
      )

      return respond(
        res,
        200,
        result,
        'Projects retrieved successfully.'
      )
    }
  )

  const getAdminProjectById = asyncHandler(
    async (req, res) => {
      const project = await service.getProjectById(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        project,
        'Project retrieved successfully.'
      )
    }
  )

  const createProject = asyncHandler(
    async (req, res) => {
      const project = await service.createProject(
        req.validated.body
      )

      return respond(
        res,
        201,
        project,
        'Project created successfully.'
      )
    }
  )

  const updateProject = asyncHandler(
    async (req, res) => {
      const project = await service.updateProject(
        req.validated.params.id,
        req.validated.body
      )

      return respond(
        res,
        200,
        project,
        'Project updated successfully.'
      )
    }
  )

  const publishProject = asyncHandler(
    async (req, res) => {
      const project = await service.publishProject(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        project,
        'Project published successfully.'
      )
    }
  )

  const archiveProject = asyncHandler(
    async (req, res) => {
      const project = await service.archiveProject(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        project,
        'Project archived successfully.'
      )
    }
  )

  const draftProject = asyncHandler(
    async (req, res) => {
      const project = await service.draftProject(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        project,
        'Project returned to draft.'
      )
    }
  )

  const deleteProject = asyncHandler(
    async (req, res) => {
      const result = await service.deleteProject(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        'Project deleted successfully.'
      )
    }
  )

  return {
    getProjects,
    getFeaturedProjects,
    getProjectBySlug,
    getAdminProjects,
    getAdminProjectById,
    createProject,
    updateProject,
    publishProject,
    archiveProject,
    draftProject,
    deleteProject,
  }
}

export const projectController =
  createProjectController()