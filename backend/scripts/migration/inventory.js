import { createHash } from 'node:crypto'

// ======================================
// ALLOWED CONTENT COLLECTIONS
// ======================================

export const COLLECTIONS = Object.freeze([
  'projects',
  'skills',
  'experiences',
  'educations',
])

// ======================================
// EXISTING QUALIFICATION RELATIONSHIPS
// ======================================

const QUALIFICATION_LINKS = Object.freeze({
  'accounting-diploma': 'cloud-accounting',
  'english-diploma': 'english-diploma',
  'advanced-level': 'advanced-level',
})

// ======================================
// NORMALIZATION
// ======================================

export function normalizeIdentity(value) {
  return typeof value === 'string'

    ? value
        .normalize('NFKC')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase()

    : ''
}

function skillIdentity(value) {
  const name = normalizeIdentity(value)

    .replace(/#/g, 'sharp')

    .replace(/\+/g, 'plus')

    .replace(/[\s._-]+/g, '')

  const aliases = {
    reactjs: 'react',
    nodejs: 'node',
    expressjs: 'express',
    threejs: 'three',
    js: 'javascript',
    html5: 'html',
    css3: 'css',
    tailwindcss: 'tailwind',
    visualstudiocode: 'vscode',
  }

  return Object.hasOwn(aliases, name)
    ? aliases[name]
    : name
}

function dateKey(value) {
  if (!value) return ''

  const parsed = new Date(value)

  return Number.isFinite(parsed.getTime())
    ? parsed.toISOString().slice(0, 10)
    : ''
}

function validSlug(value) {
  return typeof value === 'string'

    && value.length <= 180

    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)

    && value !== 'featured'
}

// ======================================
// SOURCE CONTENT FINGERPRINT
// ======================================

export function fingerprint(value) {

  const canonical = JSON.stringify(
    value,

    (_key, item) =>

      item
      && typeof item === 'object'
      && !Array.isArray(item)

        ? Object.fromEntries(

            Object.keys(item)

              .sort()

              .map(key => [
                key,
                item[key],
              ])
          )

        : item
  )

  return createHash('sha256')

    .update(canonical)

    .digest('hex')
}

// ======================================
// INVENTORY RECORD
// ======================================

function makeRow(
  collection,
  id,
  title,
  identity,
  source,
  blockers,
  warnings
) {
  return {
    collection,

    sourceKey:
      `${collection}:${String(id ?? 'missing-id')}`,

    title:
      String(title || '(missing title)'),

    identity,

    fingerprint:
      fingerprint(source),

    blockers,

    warnings,
  }
}

// ======================================
// BUILD STATIC CONTENT INVENTORY
// ======================================

export function buildInventory({
  projects,
  technologies,
  experiences,
  education,
  qualifications,
  getCaseStudy,
}) {

  for (const value of [
    projects,
    technologies,
    experiences,
    education,
    qualifications,
  ]) {

    if (!Array.isArray(value)) {
      throw new TypeError(
        'Expected static content arrays.'
      )
    }
  }

  const records = []

  const media = []

  const issues = []

  let caseStudyCount = 0

  // ====================================
  // PROJECTS AND CASE STUDIES
  // ====================================

  for (const project of projects) {

    const blockers = []

    const warnings = []

    const study =
      getCaseStudy(project.slug)

    if (study) {
      caseStudyCount++
    } else {
      warnings.push(
        'No static case study found.'
      )
    }

    if (!validSlug(project.slug)) {
      blockers.push(
        'Invalid or reserved project slug.'
      )
    }

    if (!normalizeIdentity(project.title)) {
      blockers.push(
        'Missing project title.'
      )
    }

    if (!normalizeIdentity(project.description)) {
      blockers.push(
        'Missing project description.'
      )
    }

    if (study) {
      warnings.push(
        'Preserve structured case-study content during mapping.'
      )
    }

    warnings.push(
      'Review project category, status, presentation and links.'
    )

    const sourceKey =
      `projects:${String(project.slug ?? 'missing-id')}`

    if (project.image) {

      media.push({
        sourceKey,

        role: 'cover',

        value: project.image,
      })
    }

    const gallery =
      Array.isArray(study?.gallery)
        ? study.gallery
        : []

    for (const [index, image] of gallery.entries()) {

      media.push({
        sourceKey,

        role: `gallery-${index + 1}`,

        value:
          image?.src || image?.url || '',
      })
    }

    records.push(

      makeRow(

        'projects',

        project.slug,

        project.title,

        {
          slug:
            normalizeIdentity(project.slug),

          name:
            normalizeIdentity(project.title),
        },

        {
          project,

          study: study ?? null,
        },

        blockers,

        warnings
      )
    )
  }

  // ====================================
  // TECHNOLOGY SKILLS
  // ====================================

  for (const skill of technologies) {

    const blockers = []

    const warnings = [
      'Choose a truthful skill level; do not infer proficiency.',
    ]

    if (
      !validSlug(skill.id)
      || skill.id.length > 100
    ) {

      blockers.push(
        'Invalid skill identity.'
      )
    }

    if (!normalizeIdentity(skill.name)) {

      blockers.push(
        'Missing skill name.'
      )
    }

    if (skill.category === 'languages') {

      warnings.push(
        'Map languages to programming.'
      )
    }

    if (!/^#[0-9a-f]{6}$/i.test(skill.color || '')) {

      warnings.push(
        'Review CSS-variable or missing color.'
      )
    }

    records.push(

      makeRow(

        'skills',

        skill.id,

        skill.name,

        {
          slug:
            normalizeIdentity(skill.id),

          name:
            skillIdentity(skill.name),
        },

        skill,

        blockers,

        warnings
      )
    )
  }

  // ====================================
  // PROFESSIONAL EXPERIENCE
  // ====================================

  for (const item of experiences) {

    const blockers = []

    const warnings = [

      'Preserve milestone, program, learning and related-project information.',

    ]

    const company =
      normalizeIdentity(item.organization)

    const role =
      normalizeIdentity(item.role)

    const start =
      dateKey(item.startDate)

    if (
      !item.id
      || !company
      || !role
      || !start
    ) {

      blockers.push(
        'Missing experience identity.'
      )
    }

    records.push(

      makeRow(

        'experiences',

        item.id,

        item.role,

        {
          company,

          role,

          start,
        },

        item,

        blockers,

        warnings
      )
    )
  }

  // ====================================
  // QUALIFICATION CARD RELATIONSHIPS
  // ====================================

  const linksByEducation = new Map()

  const seenQualifications = new Set()

  for (const item of qualifications) {

    if (
      !item.id
      || seenQualifications.has(item.id)
    ) {

      issues.push(
        'Missing or duplicate qualification ID.'
      )
    }

    seenQualifications.add(item.id)

    const educationId =
      Object.hasOwn(
        QUALIFICATION_LINKS,
        item.id
      )

        ? QUALIFICATION_LINKS[item.id]

        : null

    if (

      !educationId

      || !education.some(
        record => record.id === educationId
      )

    ) {

      issues.push(
        `Unmapped qualification: ${String(item.id || '(missing ID)')}`
      )

      continue
    }

    const linked =
      linksByEducation.get(educationId) || []

    linksByEducation.set(
      educationId,

      [...linked, item]
    )
  }

  // ====================================
  // EDUCATION RECORDS
  // ====================================

  for (const item of education) {

    const blockers = []

    const warnings = [

      'Preserve precise dates, highlights and presentation details.',

    ]

    const institution =
      normalizeIdentity(item.institution)

    const qualification =
      normalizeIdentity(item.qualification)

    const linked =
      linksByEducation.get(item.id) || []

    if (!item.id || !qualification) {

      blockers.push(
        'Missing education identity.'
      )
    }

    if (!institution) {

      blockers.push(
        'Institution missing; verify before migration.'
      )
    }

    if (linked.length > 1) {

      blockers.push(
        'Multiple qualification cards map to this education record.'
      )
    }

    records.push(

      makeRow(

        'educations',

        item.id,

        item.qualification,

        {
          institution,

          qualification,
        },

        {

          education: item,

          qualifications: linked,
        },

        blockers,

        warnings
      )
    )
  }

  return {

    records,

    media,

    issues,

    counts: {

      projects: projects.length,

      caseStudies: caseStudyCount,

      skills: technologies.length,

      experiences: experiences.length,

      educations: education.length,

      qualificationCards: qualifications.length,
    },
  }
}

// ======================================
// EXISTING DATABASE IDENTITIES
// ======================================

function databaseIdentity(collection, row) {

  if (collection === 'projects') {

    return {
      slug: normalizeIdentity(row.slug),

      name: normalizeIdentity(row.title),
    }
  }

  if (collection === 'skills') {

    return {
      slug: normalizeIdentity(row.slug),

      name: skillIdentity(row.name),
    }
  }

  if (collection === 'experiences') {

    return {
      company: normalizeIdentity(row.company),

      role: normalizeIdentity(row.role),

      start: dateKey(row.startDate),
    }
  }

  return {
    institution:
      normalizeIdentity(row.institution),

    qualification:
      normalizeIdentity(row.qualification),
  }
}

// ======================================
// POTENTIAL DUPLICATE DETECTION
// ======================================

const equal = (a, b) =>
  Boolean(a && b && a === b)

function potentiallySame(collection, a, b) {

  if (
    collection === 'projects'
    || collection === 'skills'
  ) {

    return equal(a.slug, b.slug)
      || equal(a.name, b.name)
  }

  if (collection === 'experiences') {

    return equal(a.company, b.company)

      && (

        equal(a.role, b.role)

        || equal(a.start, b.start)

      )
  }

  return equal(a.qualification, b.qualification)

    && (

      !a.institution

      || !b.institution

      || equal(a.institution, b.institution)

    )
}

// ======================================
// READ-ONLY MIGRATION PLANNER
// ======================================

export function planMigration(
  inventory,
  snapshot = null
) {

  const rows =
    inventory.records

  return rows.map((row, index) => {

    const sourceDuplicate =
      rows.some((other, otherIndex) =>

        otherIndex !== index

        && other.collection === row.collection

        && (

          other.sourceKey === row.sourceKey

          || potentiallySame(
            row.collection,
            row.identity,
            other.identity
          )

        )
      )

    const matches = snapshot

      ? snapshot[row.collection]

          .filter(existing =>

            potentiallySame(

              row.collection,

              row.identity,

              databaseIdentity(
                row.collection,
                existing
              )
            )
          )

          .map(existing => ({
            id: String(existing._id),

            status:
              existing.publicationStatus || 'unknown',
          }))

      : []

    const status =
      sourceDuplicate

        ? 'SOURCE_DUPLICATE'

        : row.blockers.length

          ? 'SOURCE_BLOCKED'

          : !snapshot

            ? 'PENDING_DB_CHECK'

            : matches.length > 1

              ? 'MULTIPLE_DB_MATCHES'

              : matches.length === 1

                ? 'EXISTING_REVIEW'

                : 'NEW_CANDIDATE'

    return {

      ...row,

      status,

      matches,
    }
  })
}