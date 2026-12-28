import { z } from 'zod'

import {
  EMPLOYMENT_TYPES,
} from '../constants/modelConstants.js'

import {
  requiredText,
  optionalText,
  textArray,
  urlSchema,
  objectIdSchema,
  dateSchema,
  displayOrderSchema,
  booleanQuerySchema,
  contentQuerySchema,
  publicationStatusSchema,
  createUpdateSchema,
} from './contentValidator.js'

// ========================================
// COMPANY LOGO
// ========================================

const companyLogoSchema = z.strictObject({
  url: urlSchema.refine(
    (value) => value.length > 0,
    'Logo URL is required.'
  ),

  publicId: optionalText(500),

  alt: optionalText(250),

  width: z.number().int().positive().optional(),

  height: z.number().int().positive().optional(),

  format: z.enum([
    'jpg',
    'jpeg',
    'png',
    'webp',
    'avif',
    'gif',
    'svg',
  ]).optional(),
})

// ========================================
// CREATE EXPERIENCE
// ========================================

export const createExperienceSchema =
  z.strictObject({
    company: requiredText(150),

    role: requiredText(150),

    employmentType: z.enum(
      EMPLOYMENT_TYPES
    ),

    location: optionalText(150),

    workMode: z.enum([
      'remote',
      'onsite',
      'hybrid',
      'unspecified',
    ]).optional(),

    companyWebsite: urlSchema.optional(),

    companyLogo:
      companyLogoSchema.optional(),

    startDate: dateSchema,

    endDate:
      dateSchema.nullable().optional(),

    isCurrent: z.boolean().optional(),

    description: optionalText(10000),

    responsibilities:
      textArray(30, 1000).optional(),

    achievements:
      textArray(30, 1000).optional(),

    technologies:
      textArray(40, 80).optional(),

    relatedProjects: z
      .array(objectIdSchema)
      .max(20)
      .refine(
        (items) =>
          new Set(
            items.map((id) => id.toLowerCase())
          ).size === items.length,
        'Duplicate related projects are not allowed.'
      )
      .optional(),

    displayOrder:
      displayOrderSchema.optional(),
  })

// ========================================
// UPDATE EXPERIENCE
// ========================================

export const updateExperienceSchema =
  createUpdateSchema(
    createExperienceSchema
  )

// ========================================
// PUBLIC QUERY
// ========================================

export const publicExperienceQuerySchema =
  contentQuerySchema.extend({
    employmentType: z.enum(
      EMPLOYMENT_TYPES
    ).optional(),

    isCurrent:
      booleanQuerySchema.optional(),

    workMode: z.enum([
      'remote',
      'onsite',
      'hybrid',
      'unspecified',
    ]).optional(),
  })

// ========================================
// ADMIN QUERY
// ========================================

export const adminExperienceQuerySchema =
  publicExperienceQuerySchema.extend({
    publicationStatus:
      publicationStatusSchema.optional(),
  })