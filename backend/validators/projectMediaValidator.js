import { z } from 'zod'

import {
  projectIdParamsSchema,
} from './projectValidator.js'

const galleryIndex = z
  .number()
  .int()
  .min(0)
  .max(19)

const altText = z
  .string()
  .trim()
  .max(250)

// ========================================
// URL PARAMETERS
// ========================================

export const mediaProjectParamsSchema =
  projectIdParamsSchema

export const mediaIndexParamsSchema =
  projectIdParamsSchema.extend({
    index: z
      .string()
      .regex(/^(0|[1-9]\d?)$/)
      .transform(Number)
      .refine(
        value => value >= 0 && value < 20,
        'Invalid gallery index.'
      ),
  })

// ========================================
// REVISION VALIDATION
// ========================================

export const mediaRevisionQuerySchema =
  z.strictObject({
    revision: z
      .string()
      .regex(/^(0|[1-9]\d{0,15})$/)
      .transform(Number)
      .refine(
        Number.isSafeInteger,
        'Invalid media revision.'
      ),
  })

// ========================================
// MULTIPART FIELDS
// ========================================

export const mediaUploadBodySchema =
  z.strictObject({
    alt: altText.optional().default(''),
  })

// ========================================
// COVER SELECTION
// ========================================

export const mediaCoverSelectionSchema =
  z.strictObject({
    index: galleryIndex,
  })

// ========================================
// ALTERNATIVE TEXT
// ========================================

export const mediaAltSchema =
  z.strictObject({
    alt: altText,
  })

// ========================================
// GALLERY ORDER
// ========================================

export const mediaOrderSchema =
  z.strictObject({
    order: z
      .array(galleryIndex)
      .max(20),
  })