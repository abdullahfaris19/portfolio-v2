import test from 'node:test'

import assert from 'node:assert/strict'

import {
  adaptPublicExperience,
  adaptPublicProject,
} from '../src/utils/publicContentAdapters.js'

import {
  buildPublicRequest,
} from '../src/services/publicContentService.js'

import {
  formatExperienceDate,
  formatExperiencePeriod,
  getCompanyInitials,
  adaptExperienceTechnologies,
  resolveExperienceProjects,
  adaptExperienceTimeline,
} from '../src/utils/experienceAdapter.js'

// ======================================
// TEST RECORDS
// ======================================

const projectId =
  '0123456789abcdef01234567'

const draftId =
  '1123456789abcdef01234567'

function record(overrides = {}) {

  return adaptPublicExperience({

    _id: 'experience-1',

    company: 'Big Brains',

    role: 'Development Intern',

    employmentType: 'internship',

    workMode: 'remote',

    startDate: '2026-12-04',

    endDate: null,

    isCurrent: true,

    responsibilities: [

      'Develop UI',

      'Develop UI',

      'Test APIs',
    ],

    achievements: [

      'Completed a milestone',
    ],

    technologies: [

      'React.js',

      'Node.js',

      'Vite',

      'New Tool',
    ],

    relatedProjects: [projectId],

    publicationStatus: 'published',

    ...overrides,
  })
}

function project() {

  return adaptPublicProject({

    _id: projectId,

    slug: 'warehouse-management',

    title: 'Warehouse Management',

    category: 'full-stack',

    shortDescription: 'Inventory platform',

    publicationStatus: 'published',
  })
}

// ======================================
// DATE TESTS
// ======================================

test(
  'Date-only and MongoDB ISO dates format in UTC',

  () => {

    assert.equal(

      formatExperienceDate('2026-12-04'),

      'December 2026'
    )

    assert.equal(

      formatExperienceDate(
        '2026-12-04T00:00:00.000Z'
      ),

      'December 2026'
    )
  }
)

test(
  'Invalid and missing dates never appear as Present',

  () => {

    assert.equal(

      formatExperienceDate('2026-02-30'),

      'Date unavailable'
    )

    assert.equal(

      formatExperienceDate(null),

      'Date unavailable'
    )
  }
)

test(
  'Current and completed experience periods are correct',

  () => {

    const [
      current,
      completed,
    ] = adaptExperienceTimeline([

      record(),

      record({

        _id: 'experience-2',

        isCurrent: false,

        endDate: '2027-01-20',
      }),
    ])

    assert.equal(

      formatExperiencePeriod(current),

      'December 2026 — Present'
    )

    assert.equal(

      formatExperiencePeriod(completed),

      'December 2026 — January 2027'
    )

    assert.equal(completed.status, 'Completed')
  }
)

test(
  'Original static period stays compatible',

  () => {

    assert.equal(

      formatExperiencePeriod({

        startDate: '2026-12-04',

        endDate: null,

        status: 'Ongoing',
      }),

      'December 2026 — Present'
    )
  }
)

// ======================================
// COMPANY INITIALS
// ======================================

test(
  'Organization initials are generated safely',

  () => {

    assert.equal(

      getCompanyInitials('Big Brains'),

      'BB'
    )

    assert.equal(

      getCompanyInitials('OpenAI'),

      'OP'
    )

    assert.equal(

      getCompanyInitials(''),

      '?'
    )
  }
)

// ======================================
// TECHNOLOGY ICONS
// ======================================

test(
  'Existing brand icons, Vite and generic fallback work',

  () => {

    const technologies =
      adaptExperienceTechnologies([

        'React.js',

        'Node.js',

        'Vite',

        'New Tool',
      ])

    assert.deepEqual(

      technologies.map(
        (technology) => technology.icon
      ),

      [

        'react',

        'node',

        'vite',

        'code',
      ]
    )
  }
)

// ======================================
// DETAILS
// ======================================

test(
  'Responsibilities and achievements retain their meaning',

  () => {

    const [experience] =
      adaptExperienceTimeline([record()])

    assert.equal(

      experience.organization,

      'Big Brains'
    )

    assert.equal(

      experience.responsibilities.length,

      2
    )

    assert.equal(

      experience.responsibilities[0].description,

      'Develop UI'
    )

    assert.deepEqual(

      experience.achievements,

      ['Completed a milestone']
    )

    assert.deepEqual(

      experience.learningOutcomes,

      []
    )
  }
)

// ======================================
// COMPANY LOGO
// ======================================

test(
  'Employment labels and safe company logo are mapped',

  () => {

    const [experience] =
      adaptExperienceTimeline([

        record({

          companyLogo: {

            url: 'https://example.com/logo.webp',
          },

          companyWebsite: 'https://example.com',
        }),
      ])

    assert.equal(

      experience.employmentType,

      'Internship'
    )

    assert.equal(

      experience.workMode,

      'Remote'
    )

    assert.equal(

      experience.logo,

      'https://example.com/logo.webp'
    )

    assert.equal(

      experience.companyWebsite,

      'https://example.com/'
    )

    assert.equal(

      adaptExperienceTimeline([

        record({

          companyLogo: {

            url: 'http://example.com/logo.webp',
          },
        }),

      ])[0].logo,

      ''
    )
  }
)

// ======================================
// RELATED PROJECT SECURITY
// ======================================

test(
  'Only mapped published projects are returned',

  () => {

    const results =
      resolveExperienceProjects(

        [
          projectId,

          draftId,

          projectId,
        ],

        {

          items: [

            project(),

            {

              id: draftId,

              title: 'Private project',

              slug: 'draft',

              publicationStatus: 'draft',
            },
          ],
        },

        true
      )

    assert.equal(results.length, 1)

    assert.equal(

      results[0].slug,

      'warehouse-management'
    )
  }
)

test(
  'Static project mode omits API-only case study links',

  () => {

    const results =
      resolveExperienceProjects(

        [projectId],

        [project()]
      )

    assert.equal(results[0].slug, '')
  }
)

// ======================================
// LEGACY DATA PRESERVATION
// ======================================

test(
  'Static details require an explicit database ID mapping',

  () => {

    assert.deepEqual(

      adaptExperienceTimeline([record()])[0]
        .milestones,

      []
    )

    const [experience] =
      adaptExperienceTimeline(

        [record()],

        null,

        {

          legacyDetailsById: {

            'experience-1': 'big-brains-internship',
          },
        }
      )

    assert.equal(

      experience.milestones.length,

      5
    )

    assert.equal(

      experience.plannedTechnologies.length,

      3
    )
  }
)

// ======================================
// EMPTY DATA
// ======================================

test(
  'Empty API data never falls back to static records',

  () => {

    assert.deepEqual(

      adaptExperienceTimeline([]),

      []
    )

    assert.deepEqual(

      adaptExperienceTimeline(null),

      []
    )
  }
)

// ======================================
// PUBLICATION VALIDATION
// ======================================

test(
  'Public adapter rejects draft and archived experience records',

  () => {

    assert.throws(

      () => record({

        publicationStatus: 'draft',
      })
    )

    assert.throws(

      () => record({

        publicationStatus: 'archived',
      })
    )
  }
)

// ======================================
// PROJECT CATALOG REGRESSION
// ======================================

test(
  'Project catalog is registered as an independent resource',

  () => {

    const request =
      buildPublicRequest('projectCatalog')

    assert.equal(

      request.resource,

      'projectCatalog'
    )

    assert.equal(

      request.key,

      'catalog:projects'
    )
  }
)