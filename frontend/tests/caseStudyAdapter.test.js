import test from 'node:test'
import assert from 'node:assert/strict'

import {
  adaptDynamicCaseStudy,
  getCaseStudyNeighbours,
  isCaseStudySlug,
  resolveCaseStudyImage,
} from '../src/utils/caseStudyAdapter.js'

const record = (overrides = {}) => ({
  slug: 'sample-project',

  title: 'Sample Project',

  category: 'frontend',

  shortDescription: 'Short summary',

  description: 'Detailed description',

  technologies: [
    'React',
    'Node.js',
  ],

  ...overrides,
})

// ========================================
// PROJECT VALIDATION
// ========================================

test('Slug validation rejects reserved and invalid values', () => {
  for (const slug of [
    'featured',
    '../secret',
    'x/y',
    '',
    'a'.repeat(181),
  ]) {
    assert.equal(
      isCaseStudySlug(slug),
      false
    )
  }

  assert.equal(
    isCaseStudySlug('sample-project'),
    true
  )
})

test('Public projections without publication status are accepted', () => {
  assert.ok(
    adaptDynamicCaseStudy(record())
  )
})

test('Explicit draft and archived content is rejected', () => {
  for (const publicationStatus of [
    'draft',
    'archived',
  ]) {
    assert.equal(
      adaptDynamicCaseStudy(
        record({ publicationStatus })
      ),
      null
    )
  }
})

test('Malformed and absent records are rejected', () => {
  assert.equal(
    adaptDynamicCaseStudy(null),
    null
  )

  assert.equal(
    adaptDynamicCaseStudy(
      record({ title: '' })
    ),
    null
  )
})

// ========================================
// OPTIONAL CONTENT
// ========================================

test('Partial content renders only populated sections and gallery', () => {
  const result = adaptDynamicCaseStudy(
    record({
      technologies: [],
    })
  )

  assert.equal(
    result.study.overview,
    'Detailed description'
  )

  assert.deepEqual(
    result.sectionIds,
    ['overview', 'gallery']
  )

  assert.equal(
    result.study.role,
    ''
  )
})

test('Explicit overview, problem and solution are retained', () => {
  const { study, sectionIds } =
    adaptDynamicCaseStudy(
      record({
        caseStudy: {
          overview: 'Custom overview',
          problem: 'Problem',
          solution: 'Solution',
        },
      })
    )

  assert.equal(
    study.overview,
    'Custom overview'
  )

  assert.ok(
    sectionIds.includes('problem')
  )

  assert.ok(
    sectionIds.includes('solution')
  )
})

// ========================================
// PROJECT FEATURES
// ========================================

test('Structured feature icon and status are preserved', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        features: [
          'Search | Finds projects | Completed | monitor',
        ],
      },
    })
  )

  assert.deepEqual(
    study.features[0],
    {
      key: 'feature-01',
      title: 'Search',
      description: 'Finds projects',
      status: 'Completed',
      icon: 'monitor',
    }
  )
})

test('Unstructured features do not invent implementation status', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        features: [
          'Search and filtering',
        ],
      },
    })
  )

  assert.equal(
    study.features[0].description,
    'Search and filtering'
  )

  assert.equal(
    study.features[0].status,
    'Documented'
  )
})

// ========================================
// ARCHITECTURE
// ========================================

test('Architecture lines become ordered diagram nodes', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        architecture:
          'Client | React UI | monitor\n' +
          'API | REST interface | server\n' +
          'Database | MongoDB | database',
      },
    })
  )

  assert.deepEqual(
    study.architecture.map(
      (node) => node.title
    ),
    [
      'Client',
      'API',
      'Database',
    ]
  )
})

test('Architecture prose is retained without invented connections', () => {
  const source =
    'The app uses React.\n' +
    'Implementation details are pending.'

  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        architecture: source,
      },
    })
  )

  assert.equal(
    study.architecture.length,
    1
  )

  assert.equal(
    study.architecture[0].detail,
    source
  )
})

test('Unrecognized architecture icons are not rendered as components', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        architecture:
          'API | REST | constructor',
      },
    })
  )

  assert.equal(
    study.architecture[0].icon,
    'code'
  )

  assert.equal(
    study.architecture[0].detail,
    'API | REST | constructor'
  )
})

// ========================================
// TIMELINE
// ========================================

test('Timeline preserves explicitly documented statuses', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        timeline:
          'Planning | Requirements | Completed\n' +
          'Development | Build UI | In Development',
      },
    })
  )

  assert.deepEqual(
    study.timeline.map(
      (item) => item.status
    ),
    [
      'Completed',
      'In Development',
    ]
  )

  assert.equal(
    study.timeline[1].phase,
    2
  )
})

test('Plain timeline text is not interpreted as completed milestones', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        timeline:
          'Planning and implementation',
      },
    })
  )

  assert.equal(
    study.timeline[0].status,
    'Documented'
  )
})

// ========================================
// CHALLENGES AND LEARNING
// ========================================

test('Structured challenges preserve problem and solution', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        challenges: [
          'Caching | Stale results | Invalidate cache',
        ],
      },
    })
  )

  assert.equal(
    study.challenges[0].solution,
    'Invalidate cache'
  )
})

test('Plain challenges never fabricate a solution', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      caseStudy: {
        challenges: [
          'Handling failures',
        ],
      },
    })
  )

  assert.equal(
    study.challenges[0].problem,
    'Handling failures'
  )

  assert.equal(
    study.challenges[0].solution,
    'Solution not documented.'
  )
})

test('Technology and learning arrays are deduplicated', () => {
  const { study } = adaptDynamicCaseStudy(
    record({
      technologies: [
        'React',
        'React',
        '  Node.js ',
      ],

      caseStudy: {
        learnings: [
          'REST APIs',
          'REST APIs',
          '',
        ],
      },
    })
  )

  assert.deepEqual(
    study.stack.map(
      (item) => item.name
    ),
    ['React', 'Node.js']
  )

  assert.deepEqual(
    study.learning,
    ['REST APIs']
  )
})

// ========================================
// CLOUDINARY GALLERY
// ========================================

test('Gallery preserves order and removes duplicate and invalid URLs', () => {
  const first = {
    url: 'https://res.cloudinary.com/demo/image/upload/first.webp',

    alt: 'Dashboard',

    width: 1200,
    height: 800,
  }

  const second = {
    url: 'https://example.com/second.webp',
  }

  const { study } = adaptDynamicCaseStudy(
    record({
      gallery: [
        first,

        {
          url: 'javascript:alert(1)',
        },

        first,

        second,
      ],
    })
  )

  assert.deepEqual(
    study.gallery.map(
      (image) => image.src
    ),
    [
      first.url,
      second.url,
    ]
  )

  assert.equal(
    study.gallery[0].alt,
    'Dashboard'
  )

  assert.equal(
    study.gallery[0].width,
    1200
  )
})

test('Cover is used as a gallery fallback only when necessary', () => {
  const coverImage = {
    url: 'https://example.com/cover.webp',
  }

  const { study } = adaptDynamicCaseStudy(
    record({
      coverImage,
      gallery: [],
    })
  )

  assert.equal(
    study.gallery[0].src,
    coverImage.url
  )
})

// ========================================
// IMAGE URL SECURITY
// ========================================

test('Static local image paths retain the Vite base', () => {
  assert.equal(
    resolveCaseStudyImage(
      {
        src: 'images/projects/a.webp',
      },
      '/portfolio/'
    ),
    '/portfolio/images/projects/a.webp'
  )
})

test('Remote URLs are not prefixed by the Vite base', () => {
  const src =
    'https://res.cloudinary.com/demo/image/upload/a.webp'

  assert.equal(
    resolveCaseStudyImage(
      {
        source: 'api',
        src,
      },
      '/portfolio/'
    ),
    src
  )
})

test('Unsafe and traversal image URLs are rejected', () => {
  for (const src of [
    'javascript:alert(1)',
    '//evil.example/a',
    'https://user:pass@example.com/a',
    'images/../secret',
    'images/%2e%2e/secret',
  ]) {
    assert.equal(
      resolveCaseStudyImage({ src }),
      null
    )
  }

  assert.equal(
    resolveCaseStudyImage({
      source: 'api',
      src: 'images/a.webp',
    }),
    null
  )
})

// ========================================
// PROJECT NAVIGATION
// ========================================

test('Neighbour navigation preserves public catalogue order', () => {
  const a = record({
    slug: 'a',
    title: 'A',
  })

  const b = record({
    slug: 'b',
    title: 'B',
  })

  const c = record({
    slug: 'c',
    title: 'C',
  })

  assert.deepEqual(
    getCaseStudyNeighbours(
      [
        a,
        b,
        b,

        record({
          slug: 'draft',
          publicationStatus: 'draft',
        }),

        c,
      ],
      'b'
    ),
    {
      index: 1,

      previous: {
        slug: 'a',
        title: 'A',
      },

      next: {
        slug: 'c',
        title: 'C',
      },
    }
  )
})

test('Unknown project has no invented neighbouring projects', () => {
  assert.deepEqual(
    getCaseStudyNeighbours(
      [record()],
      'missing'
    ),
    {
      index: null,
      previous: null,
      next: null,
    }
  )
})