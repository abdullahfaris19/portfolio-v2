import 'dotenv/config'

import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum([
      'development',
      'production',
      'test',
    ])
    .default('development'),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  CLIENT_URL: z
    .string()
    .url()
    .default('http://localhost:5173')
    .refine((value) => {
      try {
        const url = new URL(value)

        return (
          ['http:', 'https:'].includes(url.protocol) &&
          url.username === '' &&
          url.password === '' &&
          url.pathname === '/' &&
          url.search === '' &&
          url.hash === ''
        )
      } catch {
        return false
      }
    }, 'CLIENT_URL must be a valid HTTP or HTTPS origin'),

  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(900000),

  RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .positive()
    .default(200),

  MONGODB_URI: z
    .string()
    .default('')
    .refine(
      (value) =>
        value === '' ||
        /^mongodb(\+srv)?:\/\//.test(value),
      'Invalid MongoDB connection string'
    ),

  MONGODB_DB_NAME: z
    .string()
    .regex(/^[a-zA-Z0-9_-]+$/)
    .default('portfolio_v2'),

  MONGODB_MAX_POOL_SIZE: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),

  MONGODB_SERVER_SELECTION_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(60000)
    .default(10000),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error('Invalid environment configuration:')

  result.error.issues.forEach((issue) => {
    console.error(
      `- ${issue.path.join('.')}: ${issue.message}`
    )
  })

  throw new Error(
    'Environment validation failed.'
  )
}

export const env = Object.freeze({
  ...result.data,

  CLIENT_URL: new URL(
    result.data.CLIENT_URL
  ).origin,
})

export const isDevelopment =
  env.NODE_ENV === 'development'

export const isProduction =
  env.NODE_ENV === 'production'

export const isTest =
  env.NODE_ENV === 'test'