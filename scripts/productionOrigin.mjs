/**
 * Portfolio V2.0
 * Shared production origin configuration.
 */

export function resolveProductionOrigin(
  source = process.env
) {

  const rawValue = (
    source.RENDER_EXTERNAL_URL ||
    source.PORTFOLIO_PUBLIC_ORIGIN ||
    ''
  ).trim()

  if (!rawValue) {
    throw new Error(
      'Production public origin is not configured.'
    )
  }

  let url

  try {

    url = new URL(rawValue)

  } catch {

    throw new Error(
      'Invalid production public origin.'
    )
  }

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {

    throw new Error(
      'Production requires a valid HTTPS origin without a path.'
    )
  }

  return url.origin
}