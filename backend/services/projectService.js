import { Project } from '../models/index.js'

import ApiError from '../utils/ApiError.js'

import {
  CONTENT_STATUS,
} from '../constants/modelConstants.js'

// ========================================
// PUBLIC FIELD ALLOWLIST
// ========================================

const publicFields = [
  'title',
  'slug',
  'shortDescription',
  'description',
  'category',
  'technologies',
  'coverImage',
  'gallery',
  'links',
  'caseStudy',
  'featured',
  'status',
  'displayOrder',
  'startDate',
  'endDate',
  'publishedAt',
  'createdAt',
  'updatedAt',
].join(' ')

// ========================================
// SORT OPTIONS
// ========================================

const sortOptions = {
  'display-order': {
    displayOrder: 1,
    createdAt: -1,
    _id: 1,
  },

  newest: {
    createdAt: -1,
    _id: 1,
  },

  oldest: {
    createdAt: 1,
    _id: 1,
  },

  'title-asc': {
    title: 1,
    _id: 1,
  },

  'title-desc': {
    title: -1,
    _id: 1,
  },
}

// ========================================
// HELPERS
// ========================================

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  )
}

function buildFilters(query, publicOnly) {
  const filters = {}

  if (publicOnly) {
    filters.publicationStatus =
      CONTENT_STATUS.PUBLISHED
  } else if (query.publicationStatus) {
    filters.publicationStatus =
      query.publicationStatus
  }

  if (query.category) {
    filters.category = query.category
  }

  if (query.status) {
    filters.status = query.status
  }

  if (typeof query.featured === 'boolean') {
    filters.featured = query.featured
  }

  if (query.search) {
    const search = new RegExp(
      escapeRegex(query.search),
      'i'
    )

    filters.$or = [
      { title: search },
      { shortDescription: search },
      { technologies: search },
    ]
  }

  return filters
}

function translateDatabaseError(error) {
  if (error.code === 11000) {
    throw new ApiError(
      409,
      'A project with this slug already exists.'
    )
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(
      error.errors || {}
    ).map((issue) => ({
      field: issue.path,
      message: issue.message,
    }))

    throw new ApiError(
      400,
      'Project validation failed.',
      errors
    )
  }

  if (error.name === 'VersionError') {
    throw new ApiError(
      409,
      'Project changed. Reload it and try again.'
    )
  }

  throw error
}

// ========================================
// SERVICE FACTORY
// ========================================

export function createProjectService(Model = Project) {
  async function findRequiredProject(id) {
    const project = await Model.findById(id)

    if (!project) {
      throw new ApiError(404, 'Project not found.')
    }

    return project
  }

  async function saveProject(project) {
    try {
      return await project.save()
    } catch (error) {
      translateDatabaseError(error)
    }
  }

  // ======================================
  // LIST PROJECTS
  // ======================================

  async function listProjects(query, publicOnly = true) {
    const filters = buildFilters(query, publicOnly)

    const page = query.page
    const limit = query.limit
    const skip = (page - 1) * limit

    const databaseQuery = Model
      .find(filters)
      .sort(sortOptions[query.sort])
      .skip(skip)
      .limit(limit)

    if (publicOnly) {
      databaseQuery.select(publicFields)
    }

    const [projects, total] = await Promise.all([
      databaseQuery.exec(),
      Model.countDocuments(filters).exec(),
    ])

    const totalPages = Math.ceil(total / limit)

    return {
      projects,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    }
  }

  // ======================================
  // FEATURED PROJECTS
  // ======================================

  async function getFeaturedProjects(limit) {
    return Model
      .find({
        publicationStatus: CONTENT_STATUS.PUBLISHED,
        featured: true,
      })
      .select(publicFields)
      .sort(sortOptions['display-order'])
      .limit(limit)
      .exec()
  }

  // ======================================
  // PUBLIC PROJECT DETAILS
  // ======================================

  async function getProjectBySlug(slug) {
    const project = await Model
      .findOne({
        slug,
        publicationStatus: CONTENT_STATUS.PUBLISHED,
      })
      .select(publicFields)
      .exec()

    if (!project) {
      throw new ApiError(404, 'Project not found.')
    }

    return project
  }

  // ======================================
  // ADMIN PROJECT DETAILS
  // ======================================

  async function getProjectById(id) {
    return findRequiredProject(id)
  }

  // ======================================
  // CREATE PROJECT
  // ======================================

  async function createProject(data) {
    const project = new Model({
      ...data,

      publicationStatus: CONTENT_STATUS.DRAFT,

      publishedAt: null,
    })

    return saveProject(project)
  }

  // ======================================
  // UPDATE PROJECT
  // ======================================

  async function updateProject(id, data) {
    const project = await findRequiredProject(id)

    if (
      project.publicationStatus ===
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Return the archived project to draft before editing.'
      )
    }

    for (const [field, value] of Object.entries(data)) {
      if (
        field === 'links' ||
        field === 'caseStudy'
      ) {
        for (const [key, nestedValue] of Object.entries(value)) {
          project.set(
            `${field}.${key}`,
            nestedValue
          )
        }
      } else if (
        field === 'coverImage' &&
        value === null
      ) {
        project.set(field, undefined)
      } else {
        project.set(field, value)
      }
    }

    return saveProject(project)
  }

  // ======================================
  // PUBLISH PROJECT
  // ======================================

  async function publishProject(id) {
    const project = await findRequiredProject(id)

    if (
      project.publicationStatus ===
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Return the archived project to draft before publishing.'
      )
    }

    if (
      project.publicationStatus ===
      CONTENT_STATUS.PUBLISHED
    ) {
      return project
    }

    if (!project.description?.trim()) {
      throw new ApiError(
        400,
        'A detailed description is required before publishing.'
      )
    }

    if (!project.technologies?.length) {
      throw new ApiError(
        400,
        'At least one technology is required before publishing.'
      )
    }

    project.publicationStatus =
      CONTENT_STATUS.PUBLISHED

    project.publishedAt = new Date()

    return saveProject(project)
  }

  // ======================================
  // ARCHIVE PROJECT
  // ======================================

  async function archiveProject(id) {
    const project = await findRequiredProject(id)

    project.publicationStatus =
      CONTENT_STATUS.ARCHIVED

    return saveProject(project)
  }

  // ======================================
  // RETURN TO DRAFT
  // ======================================

  async function draftProject(id) {
    const project = await findRequiredProject(id)

    project.publicationStatus =
      CONTENT_STATUS.DRAFT

    project.publishedAt = null

    return saveProject(project)
  }

  // ======================================
  // DELETE PROJECT
  // ======================================

  async function deleteProject(id) {
    const project = await findRequiredProject(id)

    if (
      project.publicationStatus !==
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Archive the project before deleting it.'
      )
    }

    const result = await Model.deleteOne({
      _id: id,
      publicationStatus: CONTENT_STATUS.ARCHIVED,
      __v: project.__v,
    })

    if (result.deletedCount !== 1) {
      throw new ApiError(
        409,
        'Project changed. Reload it and try again.'
      )
    }

    return {
      id: String(project._id),
      deleted: true,
    }
  }

  return {
    listProjects,
    getFeaturedProjects,
    getProjectBySlug,
    getProjectById,
    createProject,
    updateProject,
    publishProject,
    archiveProject,
    draftProject,
    deleteProject,
  }
}

export const projectService = createProjectService()