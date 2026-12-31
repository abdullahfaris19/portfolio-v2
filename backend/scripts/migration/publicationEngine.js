import {
  fingerprint,
} from './inventory.js'

import {
  PUBLICATION_ORDER,
  assertTargetSet,
  publicationId,
  publicationApproval,
  contentFingerprint,
  stateFingerprint,
  targetKey,
  assertPublicVisibility,
} from './publicationPlan.js'

// ========================================
// VERIFY AN API STATE TRANSITION
// ========================================

function verifyTransition(
  target,
  record,
  expectedStatus
) {
  if (
    !record ||
    publicationId(record) !== target.id ||
    record.publicationStatus !== expectedStatus ||
    contentFingerprint(record) !== target.contentHash
  ) {
    throw new Error(
      `State transition verification failed: ${target.sourceId}`
    )
  }

  return record
}

// ========================================
// APPROVED PUBLICATION
// ========================================

export async function publishApprovedTargets(
  plan,

  {
    read,
    change,
    journal,
  }
) {
  assertTargetSet(plan.targets)

  const results = []

  // Projects are published before experiences.

  for (const collection of PUBLICATION_ORDER) {
    const targets = plan.targets.filter(
      item => item.collection === collection
    )

    for (const item of targets) {
      const before = await read(item)

      if (
        before.publicationStatus !== 'draft' ||
        stateFingerprint(before) !== item.stateHash
      ) {
        throw new Error(
          `Record changed after approval: ${item.sourceId}`
        )
      }

      // Record the intention BEFORE requesting
      // a database state change.

      await journal({
        kind: 'publish-intent',

        key: targetKey(item),

        beforeHash: item.stateHash,
      })

      const after = verifyTransition(
        item,

        await change(item, 'publish'),

        'published'
      )

      // Confirm only after inspecting the API response.

      await journal({
        kind: 'published',

        key: targetKey(item),

        afterHash: stateFingerprint(after),
      })

      results.push({
        collection: item.collection,

        sourceId: item.sourceId,

        id: item.id,

        result: 'PUBLISHED',
      })

      console.log(
        '[PUBLISHED]',
        item.collection,
        item.sourceId
      )
    }
  }

  return results
}

// ========================================
// VALIDATE JOURNAL HISTORY
// ========================================

function readPublicationHistory(plan, events) {
  const targets = new Map(
    plan.targets.map(
      item => [targetKey(item), item]
    )
  )

  const history = new Map()

  for (const event of events) {
    const item = targets.get(event.key)

    if (!item) {
      throw new Error(
        'Journal contains an unknown release record.'
      )
    }

    const previous = history.get(event.key) || {}

    if (event.kind === 'publish-intent') {
      if (
        previous.intent ||
        event.beforeHash !== item.stateHash
      ) {
        throw new Error(
          'Invalid publication intent.'
        )
      }

      previous.intent = true

    } else if (event.kind === 'published') {
      if (
        !previous.intent ||
        previous.confirmed ||
        !/^[a-f0-9]{64}$/.test(
          event.afterHash || ''
        )
      ) {
        throw new Error(
          'Invalid publication confirmation.'
        )
      }

      previous.confirmed = true

      previous.afterHash = event.afterHash

    } else if (
      event.kind === 'rollback-intent' ||
      event.kind === 'rolled-back'
    ) {
      if (!previous.confirmed) {
        throw new Error(
          'Invalid rollback journal entry.'
        )
      }

    } else {
      throw new Error(
        'Unknown publication journal event.'
      )
    }

    history.set(event.key, previous)
  }

  return history
}

// ========================================
// PREPARE A SAFE ROLLBACK
// ========================================

export function prepareRollback(
  plan,
  events,
  adminCatalogues
) {
  assertTargetSet(plan.targets)

  const history = readPublicationHistory(
    plan,
    events
  )

  const rows = []

  // Reverse publication order:
  // education, experience, skills and projects.

  for (const collection of
    [...PUBLICATION_ORDER].reverse()) {

    const targets = plan.targets
      .filter(
        item => item.collection === collection
      )
      .reverse()

    for (const item of targets) {
      const key = targetKey(item)

      const entry = history.get(key)

      const record = adminCatalogues[collection]
        .find(
          value =>
            publicationId(value) === item.id
        )

      let action
      let stateHash = null

      if (!record) {
        action = 'REVIEW_MISSING'

      } else {
        stateHash = stateFingerprint(record)

        const sameContent =
          contentFingerprint(record) ===
            item.contentHash

        if (!sameContent) {
          action = 'REVIEW_CHANGED'

        } else if (
          record.publicationStatus === 'draft'
        ) {
          action = entry?.intent
            ? 'ALREADY_DRAFT'
            : 'NOT_ATTEMPTED'

        } else if (
          record.publicationStatus !== 'published'
        ) {
          action = 'REVIEW_CHANGED'

        } else if (!entry?.intent) {
          action = 'REVIEW_NOT_OWNED'

        } else if (!entry.confirmed) {
          action = 'REVIEW_UNCONFIRMED'

        } else if (stateHash !== entry.afterHash) {
          action = 'REVIEW_CHANGED'

        } else {
          action = 'RETURN_TO_DRAFT'
        }
      }

      rows.push({
        target: item,

        action,

        stateHash,
      })
    }
  }

  return rows
}

// ========================================
// ROLLBACK APPROVAL
// ========================================

export function rollbackApproval(
  plan,
  events,
  rows
) {
  return fingerprint({
    operation: 'portfolio-publication-rollback-v1',

    release: publicationApproval(plan),

    events,

    records: rows.map(row => ({
      key: targetKey(row.target),

      action: row.action,

      stateHash: row.stateHash,
    })),
  })
}

// ========================================
// EXECUTE APPROVED ROLLBACK
// ========================================

export async function rollbackApprovedTargets(
  rows,

  {
    read,
    change,
    journal,
  }
) {
  if (
    rows.some(
      row => row.action.startsWith('REVIEW_')
    )
  ) {
    throw new Error(
      'Rollback contains records requiring manual review.'
    )
  }

  const results = []

  for (const row of rows) {
    if (row.action !== 'RETURN_TO_DRAFT') {
      continue
    }

    const item = row.target

    const before = await read(item)

    if (
      before.publicationStatus !== 'published' ||
      stateFingerprint(before) !== row.stateHash
    ) {
      throw new Error(
        `Rollback record changed: ${item.sourceId}`
      )
    }

    await journal({
      kind: 'rollback-intent',

      key: targetKey(item),

      beforeHash: row.stateHash,
    })

    const after = verifyTransition(
      item,

      await change(item, 'draft'),

      'draft'
    )

    await journal({
      kind: 'rolled-back',

      key: targetKey(item),

      afterHash: stateFingerprint(after),
    })

    results.push({
      collection: item.collection,

      sourceId: item.sourceId,

      result: 'RETURNED_TO_DRAFT',
    })

    console.log(
      '[RETURNED TO DRAFT]',
      item.collection,
      item.sourceId
    )
  }

  return results
}

// ========================================
// VERIFY ROLLBACK
// ========================================

export function verifyRolledBackRelease(
  plan,
  adminCatalogues,
  publicCatalogues
) {
  assertPublicVisibility(
    adminCatalogues,
    publicCatalogues
  )

  for (const item of plan.targets) {
    const record = adminCatalogues[item.collection]
      .find(
        entry =>
          publicationId(entry) === item.id
      )

    verifyTransition(
      item,
      record,
      'draft'
    )
  }

  return true
}