import { z } from 'zod'

import {
  EDUCATION_TYPES,
} from '../constants/modelConstants.js'

import {
  requiredText,
  optionalText,
  textArray,
  urlSchema,
  yearSchema,
  displayOrderSchema,
  contentQuerySchema,
  publicationStatusSchema,
  createUpdateSchema,
} from './contentValidator.js'

// ========================================
// EDUCATION STATUS
// ========================================

const educationStatusSchema = z.enum([
  'in-progress',
  'completed',
  'paused',
])

// ========================================
// CREATE EDUCATION
// ========================================

export const createEducationSchema =
  z.strictObject({
    institution: requiredText(200),

    qualification: requiredText(200),

    fieldOfStudy: optionalText(150),

    type: z.enum(EDUCATION_TYPES),

    startYear: yearSchema.optional(),

    endYear: yearSchema.optional(),

    status:
      educationStatusSchema.optional(),

    grade: optionalText(100),

    description: optionalText(5000),

    achievements:
      textArray(30, 500).optional(),

    credentialUrl: urlSchema.optional(),

    displayOrder:
      displayOrderSchema.optional(),
  })

// ========================================
// UPDATE EDUCATION
// ========================================

export const updateEducationSchema =
  createUpdateSchema(
    createEducationSchema
  )

// ========================================
// PUBLIC QUERY
// ========================================

export const publicEducationQuerySchema =
  contentQuerySchema.extend({
    type: z.enum(
      EDUCATION_TYPES
    ).optional(),

    status:
      educationStatusSchema.optional(),
  })

// ========================================
// ADMIN QUERY
// ========================================

export const adminEducationQuerySchema =
  publicEducationQuerySchema.extend({
    publicationStatus:
      publicationStatusSchema.optional(),
  })