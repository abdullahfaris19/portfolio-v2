// ======================================
// EDUCATION CATALOG ERROR
// ======================================

export class EducationCatalogError extends Error {

  constructor(message) {

    super(message)

    this.name = 'EducationCatalogError'
  }
}

// ======================================
// LOAD ALL PUBLISHED EDUCATION RECORDS
// ======================================

export async function loadEducationCatalog(

  fetchPage,

  {
    pageSize = 50,

    maxPages = 20,
  } = {}

) {

  const items = []

  const seen = new Set()

  let total = null

  let totalPages = null

  for (
    let page = 1;
    page <= maxPages;
    page += 1
  ) {

    const result = await fetchPage({

      page,

      limit: pageSize,

      sort: 'display-order',
    })

    const info =
      result?.pagination

    // Validate pagination.

    if (

      !Array.isArray(result?.items)

      || info?.page !== page

      || info.limit !== pageSize

      || !Number.isSafeInteger(info.total)

      || info.total < 0

      || info.totalPages !==
        Math.ceil(info.total / pageSize)

    ) {

      throw new EducationCatalogError(
        'Invalid education pagination.'
      )
    }

    // Store expected catalog size.

    if (total === null) {

      total = info.total

      totalPages = info.totalPages

      if (totalPages > maxPages) {

        throw new EducationCatalogError(
          'Education catalogue exceeds its supported limit.'
        )
      }
    }

    // Detect records changing during pagination.

    if (

      info.total !== total

      || info.totalPages !== totalPages

    ) {

      throw new EducationCatalogError(
        'Education records changed during loading. Please retry.'
      )
    }

    const expectedCount = Math.min(

      pageSize,

      Math.max(
        0,
        total - (page - 1) * pageSize
      )
    )

    if (result.items.length !== expectedCount) {

      throw new EducationCatalogError(
        'Incomplete education page.'
      )
    }

    // Protect against duplicate records.

    for (const item of result.items) {

      if (!item?.id || seen.has(item.id)) {

        throw new EducationCatalogError(
          'Duplicate or invalid education record.'
        )
      }

      seen.add(item.id)

      items.push(item)
    }

    // All pages retrieved successfully.

    if (page >= totalPages) {

      return {

        items,

        total,
      }
    }
  }

  throw new EducationCatalogError(
    'Education catalogue could not be fully loaded.'
  )
}