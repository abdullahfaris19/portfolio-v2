export function resolveVercelOrigin(source = process.env) {
  const explicitOrigin =
    source.PORTFOLIO_PUBLIC_ORIGIN?.trim()

  const productionDomain =
    source.VERCEL_PROJECT_PRODUCTION_URL?.trim()

  const candidate =
    explicitOrigin ||
    (
      productionDomain
        ? `https://${productionDomain}`
        : ''
    )

  if (!candidate) {
    throw new Error(
      'Portfolio production origin is not configured.'
    )
  }

  let url

  try {
    url = new URL(candidate)
  } catch {
    throw new Error(
      'Portfolio production origin is invalid.'
    )
  }

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    url.port
  ) {
    throw new Error(
      'Portfolio production origin must be an HTTPS origin.'
    )
  }

  return url.origin
}


export function assertProductionDeployment(
  source = process.env
) {
  if (
    source.VERCEL_ENV &&
    source.VERCEL_ENV !== 'production'
  ) {
    throw new Error(
      'This portfolio configuration permits production deployments only.'
    )
  }
}