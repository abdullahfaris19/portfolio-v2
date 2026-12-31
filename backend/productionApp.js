import express from 'express'
import helmet from 'helmet'

import {
  createHash,
} from 'node:crypto'

import {
  existsSync,
  readFileSync,
} from 'node:fs'

import {
  relative,
  resolve,
} from 'node:path'

import {
  fileURLToPath,
} from 'node:url'

const defaultDistDirectory =
  fileURLToPath(
    new URL(
      '../frontend/dist/',
      import.meta.url
    )
  )

/**
 * Allow trusted inline scripts from our compiled
 * frontend without enabling unsafe-inline scripts.
 */
export function getInlineScriptHashes(html) {

  const normalizedHtml =
    html.replace(/\r\n?/g, '\n')

  const scriptPattern =
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi

  const hashes = new Set()

  for (
    const match of normalizedHtml.matchAll(
      scriptPattern
    )
  ) {

    const attributes = match[1]

    const contents = match[2]

    const externalScript =
      /(?:^|\s)src\s*=/i.test(
        attributes
      )

    if (
      externalScript ||
      !contents.trim()
    ) {
      continue
    }

    const hash =
      createHash('sha256')
        .update(contents, 'utf8')
        .digest('base64')

    hashes.add(
      `'sha256-${hash}'`
    )
  }

  return [...hashes]
}

/**
 * Create an HTTP application that serves the built
 * React frontend and the existing REST API.
 */
export function createProductionApp({
  apiApp,

  distDirectory =
    defaultDistDirectory,

  trustRenderProxy = false,

  isReady = () => true,
}) {

  const indexFile =
    resolve(
      distDirectory,
      'index.html'
    )

  if (!existsSync(indexFile)) {

    throw new Error(
      'Production frontend is missing. Run build:production first.'
    )
  }

  const html =
    readFileSync(
      indexFile,
      'utf8'
    )

  const scriptHashes =
    getInlineScriptHashes(html)

  const app = express()

  app.disable('x-powered-by')

  if (trustRenderProxy) {

    // Limit trust to the immediate ingress proxy.
    app.set('trust proxy', 1)

    apiApp.set('trust proxy', 1)
  }

  /**
   * Lightweight hosting health endpoint.
   *
   * Kept outside the regular API rate limiter,
   * because the hosting platform calls it repeatedly.
   */
  app.get(
    '/healthz',

    helmet(),

    (req, res) => {

      const ready =
        Boolean(isReady())

      res.set(
        'Cache-Control',
        'no-store'
      )

      return res
        .status(ready ? 200 : 503)
        .json({
          success: ready,

          status: ready
            ? 'ready'
            : 'unavailable',
        })
    }
  )

  const frontendSecurity = helmet({
    contentSecurityPolicy: {

      directives: {

        scriptSrc: [
          "'self'",
          ...scriptHashes,
        ],

        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https:',
        ],

        connectSrc: [
          "'self'",
          'https://res.cloudinary.com',
        ],

        frameSrc: [
          "'self'",
          'blob:',
        ],

        workerSrc: [
          "'self'",
          'blob:',
        ],

        objectSrc: [
          "'none'",
        ],
      },
    },
  })

  /**
   * Serve the production assets.
   */
  const serveFrontend =
    express.static(
      distDirectory,

      {
        index: 'index.html',

        dotfiles: 'ignore',

        redirect: false,

        fallthrough: true,

        maxAge: 0,

        setHeaders(res, filePath) {

          const assetPath =
            relative(
              distDirectory,
              filePath
            ).replaceAll('\\', '/')

          const versionedAsset =
            /^assets\/.+-[\w-]{8}\.(js|css|woff2)$/i
              .test(assetPath)

          if (versionedAsset) {

            res.setHeader(
              'Cache-Control',
              'public, max-age=31536000, immutable'
            )

          } else {

            res.setHeader(
              'Cache-Control',
              'no-cache'
            )
          }
        },
      }
    )

  /**
   * Preserve all existing API endpoints.
   */
  app.use((req, res, next) => {

    if (
      /^\/api(?:\/|$)/i.test(
        req.path
      )
    ) {
      return next()
    }

    if (
      !['GET', 'HEAD'].includes(
        req.method
      )
    ) {
      return next()
    }

    return frontendSecurity(
      req,

      res,

      (error) => {

        if (error) {
          return next(error)
        }

        return serveFrontend(
          req,
          res,
          next
        )
      }
    )
  })

  /**
   * Existing Express API, authentication,
   * controllers and error middleware.
   */
  app.use(apiApp)

  /**
   * Final error handler for production
   * frontend-serving failures.
   */
  app.use((error, req, res, next) => {

    if (res.headersSent) {
      return next(error)
    }

    console.error(
      'Production HTTP error:',
      error.name
    )

    return res.status(500).json({
      success: false,

      message:
        'The requested resource could not be served.',
    })
  })

  return app
}