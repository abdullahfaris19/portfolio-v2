import { z } from 'zod'

import {
  CONTENT_STATUS,
} from '../constants/modelConstants.js'

import {
  isValidHttpUrl,
} from '../models/shared/schemaHelpers.js'

// ========================================
// COMMON FIELD VALIDATORS
// ========================================

export const requiredText = (maxLength) =>
  z.string().trim().min(1).max(maxLength)

export const optionalText = (maxLength) =>
  z.string().trim().max(maxLength).optional()

export const textArray = (maxItems, maxLength) =>
  z.array(
    requiredText(maxLength)
  ).max(maxItems)

export const urlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isValidHttpUrl, {
    message: 'Invalid HTTP or HTTPS URL.',
  })

export const objectIdSchema = z
  .string()
  .regex(
    /^[a-f0-9]{24}$/i,
    'Invalid MongoDB document ID.'
  )

export const idParamsSchema = z.strictObject({
  id: objectIdSchema,
})

export const displayOrderSchema = z
  .number()
  .int()
  .min(0)
  .max(100000)

export const booleanQuerySchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')

export const dateSchema = z
  .union([
    z.iso.date(),
    z.iso.datetime({ offset: true }),
  ])
  .transform((value) => new Date(value))

export const yearSchema = z
  .number()
  .int()
  .min(1900)
  .max(2200)

// ========================================
// PAGINATION
// ========================================

export const contentQuerySchema = z.strictObject({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(10000)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20),

  search: z.string().trim().max(100).optional(),

  sort: z.enum([
    'display-order',
    'newest',
    'oldest',
  ]).default('display-order'),
})

export const publicationStatusSchema = z.enum(
  Object.values(CONTENT_STATUS)
)

// ========================================
// UPDATE SCHEMA HELPER
// ========================================

export function createUpdateSchema(schema) {
  return schema
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message: 'At least one update field is required.',
      }
    )
}