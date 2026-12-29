function deepFreeze(value) {
  if (
    value
    && typeof value === 'object'
    && !Object.isFrozen(value)
  ) {
    for (const child of Object.values(value)) {
      deepFreeze(child)
    }

    Object.freeze(value)
  }

  return value
}

function cancelled() {
  const error = new Error(
    'Public request invalidated.'
  )

  error.name = 'AbortError'

  return error
}

export function createPublicContentCache({
  ttlMs = 30000,
  maxEntries = 64,
  now = Date.now,
} = {}) {
  if (
    !Number.isFinite(ttlMs)
    || ttlMs < 0
    || !Number.isInteger(maxEntries)
    || maxEntries < 1
  ) {
    throw new TypeError(
      'Invalid public cache settings.'
    )
  }

  const entries = new Map()

  const pending = new Map()

  // ======================================
  // CHECK FRESHNESS
  // ======================================

  function isFresh(key) {
    const entry = entries.get(key)

    if (!entry) return false

    if (entry.expiresAt <= now()) {
      entries.delete(key)

      return false
    }

    return true
  }

  // ======================================
  // LOAD OR REUSE DATA
  // ======================================

  function get(key, loader) {
    const existing = pending.get(key)

    // Reuse an existing in-flight request.
    if (existing) {
      return existing.promise
    }

    if (isFresh(key)) {
      const entry = entries.get(key)

      // Mark this entry recently used.
      entries.delete(key)
      entries.set(key, entry)

      return Promise.resolve(entry.value)
    }

    const ticket = {
      controller: new AbortController(),
      promise: null,
    }

    pending.set(key, ticket)

    ticket.promise = Promise.resolve()
      .then(() => {
        if (ticket.controller.signal.aborted) {
          throw cancelled()
        }

        return loader(
          ticket.controller.signal
        )
      })
      .then((result) => {
        // Prevent obsolete requests from
        // repopulating invalidated cache entries.
        if (pending.get(key) !== ticket) {
          throw cancelled()
        }

        const value = deepFreeze(result)

        if (ttlMs > 0) {
          entries.set(key, {
            value,

            expiresAt: now() + ttlMs,
          })

          // Least recently used eviction.
          while (entries.size > maxEntries) {
            entries.delete(
              entries.keys().next().value
            )
          }
        }

        return value
      })
      .finally(() => {
        if (pending.get(key) === ticket) {
          pending.delete(key)
        }
      })

    return ticket.promise
  }

  // ======================================
  // REMOVE COMPLETED RESPONSE
  // ======================================

  function evict(key) {
    entries.delete(key)
  }

  // ======================================
  // INVALIDATE INCLUDING PENDING REQUEST
  // ======================================

  function invalidate(key) {
    entries.delete(key)

    const ticket = pending.get(key)

    if (ticket) {
      pending.delete(key)

      ticket.controller.abort()
    }
  }

  // ======================================
  // CLEAR ALL CACHE ENTRIES
  // ======================================

  function clear() {
    entries.clear()

    for (const key of [...pending.keys()]) {
      invalidate(key)
    }
  }

  return {
    get,
    isFresh,
    evict,
    invalidate,
    clear,
  }
}