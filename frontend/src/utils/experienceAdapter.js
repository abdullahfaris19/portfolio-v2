import {
  experiences as legacyExperiences,
} from '../data/experience.js'

import {
  safePublicUrl,
} from './publicContentAdapters.js'

import {
  resolveTechnologyIconKey,
  safeTechnologyIconUrl,
} from './technologyAdapter.js'

// ======================================
// EMPLOYMENT LABELS
// ======================================

const employmentLabels = {
  internship: 'Internship',

  'full-time': 'Full-time',

  'part-time': 'Part-time',

  freelance: 'Freelance',

  contract: 'Contract',

  volunteer: 'Volunteer',
}

// ======================================
// WORK MODE LABELS
// ======================================

const workModeLabels = {
  remote: 'Remote',

  onsite: 'On-site',

  hybrid: 'Hybrid',
}

// ======================================
// PROJECT CATEGORY LABELS
// ======================================

const projectLabels = {
  frontend: 'Frontend',

  'full-stack': 'Full-stack',

  backend: 'Backend',

  academic: 'Academic',

  other: 'Other',
}

function label(labels, value) {

  return Object.hasOwn(labels, value)
    ? labels[value]
    : ''
}

// ======================================
// CLEAN STRING ARRAYS
// ======================================

function uniqueStrings(values) {

  if (!Array.isArray(values)) return []

  return [...new Set(
    values

      .filter(
        (value) => typeof value === 'string'
      )

      .map(
        (value) => value.trim()
      )

      .filter(Boolean)
  )]
}

// ======================================
// DATE PARSING
// ======================================

function parseExperienceDate(value) {

  if (typeof value !== 'string') {
    return null
  }

  const match =
    /^(\d{4}-\d{2}-\d{2})(?:T.*)?$/.exec(value)

  if (!match) return null

  const date =
    new Date(`${match[1]}T00:00:00Z`)

  return Number.isFinite(date.getTime())

    && date.toISOString().slice(0, 10)
      === match[1]

    ? date

    : null
}

// ======================================
// DATE FORMATTING
// ======================================

export function formatExperienceDate(value) {

  const date =
    parseExperienceDate(value)

  if (!date) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(
    'en-US',

    {
      month: 'long',

      year: 'numeric',

      timeZone: 'UTC',
    }

  ).format(date)
}

// ======================================
// EMPLOYMENT PERIOD
// ======================================

export function formatExperiencePeriod(experience) {

  const current =
    experience.source === 'api'

      ? experience.isCurrent === true

      : experience.status === 'Ongoing'
        && !experience.endDate

  return `${formatExperienceDate(experience.startDate)} — ${
    current
      ? 'Present'
      : formatExperienceDate(experience.endDate)
  }`
}

// ======================================
// COMPANY INITIALS
// ======================================

export function getCompanyInitials(company) {

  const words =
    String(company ?? '')

      .trim()

      .split(/\s+/)

      .filter(Boolean)

  if (!words.length) {
    return '?'
  }

  return (

    words.length === 1

      ? Array.from(words[0])
          .slice(0, 2)
          .join('')

      : Array.from(words[0])[0]
        + Array.from(words[1])[0]

  ).toUpperCase()
}

// ======================================
// TECHNOLOGY TAG ADAPTER
// ======================================

export function adaptExperienceTechnologies(values) {

  return uniqueStrings(values)

    .map((name) => ({

      name,

      icon:
        /^vite(?:[.\s-]?js)?$/i.test(name)

          ? 'vite'

          : resolveTechnologyIconKey(name),
    }))
}

// ======================================
// RELATED PROJECT RESOLUTION
// ======================================

export function resolveExperienceProjects(
  ids,

  catalog,

  linkProjects = false
) {

  const projects =
    Array.isArray(catalog)

      ? catalog

      : catalog?.items || catalog?.projects || []

  const byId = new Map(

    projects

      .filter((project) =>

        typeof project?.id === 'string'

        && typeof project.title === 'string'

        && (
          !Object.hasOwn(
            project,
            'publicationStatus'
          )

          || project.publicationStatus === 'published'
        )
      )

      .map((project) => [
        project.id.toLowerCase(),

        project,
      ])
  )

  return [
    ...new Set(
      uniqueStrings(ids)
        .map((id) => id.toLowerCase())
    ),
  ]

    .map((id) => byId.get(id))

    .filter(Boolean)

    .map((project) => ({

      id: project.id,

      title: project.title,

      slug:
        linkProjects
        && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
          project.slug
        )

          ? project.slug

          : '',

      type:
        label(projectLabels, project.category),

      description:
        project.shortDescription
        || project.description
        || '',
    }))
}

// ======================================
// MAIN EXPERIENCE ADAPTER
// ======================================

export function adaptExperienceTimeline(

  items,

  catalog = null,

  {
    linkProjects = false,

    legacyDetailsById = {},
  } = {}

) {

  return (items || []).map((record) => {

    const legacyId =
      Object.hasOwn(
        legacyDetailsById,
        record.id
      )

        ? legacyDetailsById[record.id]

        : null

    const legacy =
      legacyExperiences.find(
        (entry) => entry.id === legacyId
      )

    return {

      id: record.id,

      source: 'api',

      organization: record.company,

      initials:
        getCompanyInitials(record.company),

      logo:
        safeTechnologyIconUrl(
          record.companyLogo?.url
        ),

      role: record.role,

      employmentType:
        label(
          employmentLabels,
          record.employmentType
        ),

      workMode:
        label(
          workModeLabels,
          record.workMode
        ),

      location: record.location,

      companyWebsite:
        safePublicUrl(record.companyWebsite),

      startDate: record.startDate,

      endDate: record.endDate,

      isCurrent:
        record.isCurrent === true,

      status:
        record.isCurrent
          ? 'Ongoing'
          : 'Completed',

      description: record.description,

      technologies:
        adaptExperienceTechnologies(
          record.technologies
        ),

      responsibilities:
        uniqueStrings(record.responsibilities)

          .map((description, index) => ({

            id:
              `${record.id}-responsibility-${index}`,

            title: '',

            description,
          })),

      achievements:
        uniqueStrings(record.achievements),

      relatedProjects:
        resolveExperienceProjects(

          record.relatedProjectIds,

          catalog,

          linkProjects
        ),

      // Original advanced internship details.
      // Only included through explicit mapping.

      program:
        legacy?.program || '',

      milestones:
        legacy?.milestones || [],

      skills:
        legacy?.skills || [],

      learningOutcomes:
        legacy?.learningOutcomes || [],

      plannedTechnologies:
        legacy?.plannedTechnologies || [],
    }
  })
}