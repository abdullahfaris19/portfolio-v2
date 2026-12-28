import api from './api'

import {
  getDatabaseReadiness,
} from './healthService'

const resources = new Set([
  'projects',
  'skills',
  'experiences',
  'educations',
])

function unwrapResponse(response) {
  if (
    response.data?.success !== true ||
    !response.data?.data
  ) {
    throw new Error('Invalid API response.')
  }

  return response.data.data
}

// Dashboard summary.
export async function getDashboardData(signal) {
  const response = await api.get(
    '/admin/dashboard',

    {
      withCredentials: true,
      timeout: 20000,
      signal,
    }
  )

  const data = unwrapResponse(response)

  if (
    !data.statistics ||
    !data.publication ||
    !Array.isArray(data.recentProjects)
  ) {
    throw new Error('Invalid dashboard response.')
  }

  return data
}

// Real API and database readiness report.
export async function getDashboardHealth(signal) {
  const response =
    await getDatabaseReadiness(signal)

  const database = response.data?.database

  return {
    api: 'Reachable',

    database:
      database?.connected === true &&
      database?.reachable === true
        ? 'Connected'
        : database
          ? 'Not ready'
          : 'Unknown',
  }
}

// Existing protected CRUD listing APIs.
export async function getAdminRecords(
  resource,
  page,
  signal
) {
  if (!resources.has(resource)) {
    throw new Error('Unknown content resource.')
  }

  const response = await api.get(
    `/admin/${resource}`,

    {
      withCredentials: true,
      signal,

      params: {
        page,
        limit: 10,
      },
    }
  )

  const data = unwrapResponse(response)

  // Project listings use "projects".
  // Other content listings use "items".
  const items =
    resource === 'projects'
      ? data.projects
      : data.items

  if (
    !Array.isArray(items) ||
    !data.pagination ||
    !Number.isInteger(data.pagination.total)
  ) {
    throw new Error('Invalid content listing.')
  }

  return {
    items,

    pagination: {
      page: data.pagination.page,
      total: data.pagination.total,

      totalPages: Math.max(
        1,
        data.pagination.totalPages
      ),
    },
  }
}