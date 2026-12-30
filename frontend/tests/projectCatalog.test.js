import test from 'node:test'
import assert from 'node:assert/strict'

import {
  adaptProjectCards,
  resolveProjectImage,
  loadProjectCatalog,
  paginateProjects,
} from '../src/utils/projectCatalog.js'

import {
  filterProjects,
  DEFAULT_PROJECT_FILTERS,
} from '../src/utils/projectFilters.js'

const makeRecords = (count) =>
  Array.from(
    { length: count },
    (_, i) => ({
      id: String(i + 1),
      slug: `project-${i + 1}`,
      title: `Project ${i + 1}`,

      category: 'frontend',
      status: 'completed',

      technologies:
        i % 2 ? ['React'] : ['PHP'],

      displayOrder: i,

      shortDescription:
        'Current API description',

      featured: i === 0,
    })
  )

const pageLoader =
  (records) =>
    async ({ page, limit }) => ({
      items: records.slice(
        (page - 1) * limit,
        page * limit
      ),

      pagination: {
        page,
        limit,

        total: records.length,

        totalPages: Math.ceil(
          records.length / limit
        ),
      },
    })

test('All server pages are loaded', async () => {
  const records = makeRecords(105)

  const result = await loadProjectCatalog(
    pageLoader(records)
  )

  assert.deepEqual(result.items, records)
})

test('Empty catalog is valid', async () => {
  assert.deepEqual(
    await loadProjectCatalog(pageLoader([])),
    {
      items: [],
      total: 0,
    }
  )
})

test('Excessive catalogue fails explicitly', async () => {
  await assert.rejects(
    loadProjectCatalog(
      pageLoader(makeRecords(101)),
      { maxPages: 2 }
    ),
    /capacity/
  )
})

test('Malformed pagination is rejected', async () => {
  await assert.rejects(
    loadProjectCatalog(
      async () => ({ items: [] })
    ),
    /pagination/
  )
})

test('Duplicate slug is rejected', async () => {
  const records = makeRecords(51)

  records[50].slug = records[0].slug

  await assert.rejects(
    loadProjectCatalog(pageLoader(records)),
    /Duplicate/
  )
})

test('Missing records are rejected', async () => {
  const loader = pageLoader(makeRecords(50))

  await assert.rejects(
    loadProjectCatalog(async (params) => {
      const data = await loader(params)

      return {
        ...data,
        items: [],
      }
    }),
    /Incomplete/
  )
})

test('API cover and current description are preserved', () => {
  const [card] = adaptProjectCards([
    {
      ...makeRecords(1)[0],

      slug: 'velora-coffee',

      coverImage: {
        url: 'https://res.cloudinary.com/demo/image/upload/coffee.webp',
        alt: 'Coffee',
        width: 1200,
        height: 800,
      },
    },
  ])

  assert.equal(card.previewType, 'coffee')

  assert.equal(
    card.description,
    'Current API description'
  )

  assert.equal(card.imageHeight, 800)

  assert.equal(card.imageAlt, 'Coffee')

  assert.equal(
    resolveProjectImage(card, '/portfolio/'),
    card.image
  )
})

test('Missing API images never restore old screenshots', () => {
  const [card] = adaptProjectCards([
    {
      ...makeRecords(1)[0],
      slug: 'velora-coffee',
    },
  ])

  assert.equal(card.image, null)
})

test('Gallery may provide a cover and unsafe links are removed', () => {
  const [card] = adaptProjectCards([
    {
      ...makeRecords(1)[0],

      coverImage: {
        url: 'javascript:alert(1)',
      },

      gallery: [
        {
          url: 'https://example.com/image.webp',
        },
      ],

      links: {
        github: 'https://secret@example.com',
        liveDemo: 'javascript:alert(1)',
      },
    },
  ])

  assert.equal(
    card.image,
    'https://example.com/image.webp'
  )

  assert.equal(card.githubUrl, null)

  assert.equal(card.liveUrl, null)
})

test('New featured projects get a generic large preview', () => {
  const [card] = adaptProjectCards(
    makeRecords(1),
    {
      featuredLayout: true,
    }
  )

  assert.equal(card.featuredSize, 'large')

  assert.equal(card.previewType, 'generic')
})

test('Static images keep their Vite base path', () => {
  assert.equal(
    resolveProjectImage(
      {
        image: 'images/projects/test.webp',
      },
      '/portfolio/'
    ),
    '/portfolio/images/projects/test.webp'
  )

  assert.equal(
    resolveProjectImage({
      image: 'images/../private.webp',
    }),
    null
  )
})

test('Pagination slices and clamps safely', () => {
  const records = makeRecords(13)

  assert.equal(
    paginateProjects(records, '2').items.length,
    6
  )

  assert.equal(
    paginateProjects(records, '99').page,
    3
  )

  assert.equal(
    paginateProjects(records, '-2').page,
    1
  )

  assert.equal(
    paginateProjects(records, 'NaN').page,
    1
  )

  assert.equal(
    paginateProjects([], '2').first,
    0
  )

  assert.equal(
    paginateProjects(records, '3').last,
    13
  )
})

test('Search and technology filters run before pagination', () => {
  const cards = adaptProjectCards(
    makeRecords(18)
  )

  const filtered = filterProjects(
    cards,
    {
      ...DEFAULT_PROJECT_FILTERS,

      search: 'project',

      technology: 'React',
    }
  )

  assert.equal(filtered.length, 9)

  assert.equal(
    paginateProjects(filtered, '2').items.length,
    3
  )
})

test('Valid repository and demo links are retained', () => {
  const [card] = adaptProjectCards([
    {
      ...makeRecords(1)[0],

      links: {
        github: 'https://github.com/example/project',
        liveDemo: 'https://example.com/demo',
      },
    },
  ])

  assert.equal(
    card.githubUrl,
    'https://github.com/example/project'
  )

  assert.equal(
    card.liveUrl,
    'https://example.com/demo'
  )
})

test('Catalogue changes between requests fail instead of returning partial data', async () => {
  const first = pageLoader(makeRecords(51))

  const changed = pageLoader(makeRecords(50))

  await assert.rejects(
    loadProjectCatalog(
      (params) =>
        params.page === 1
          ? first(params)
          : changed(params)
    ),
    /changed/
  )
})