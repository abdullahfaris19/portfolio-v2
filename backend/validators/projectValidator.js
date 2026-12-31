import { z } from 'zod'

import {
  CONTENT_STATUS,
  PROJECT_CATEGORIES,
  PROJECT_STATUS,
} from '../constants/modelConstants.js'

import {
  isValidHttpUrl,
} from '../models/shared/schemaHelpers.js'

// ========================================
// REUSABLE VALIDATORS
// ========================================

const urlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isValidHttpUrl, {
    message: 'Invalid HTTP or HTTPS URL.',
  })

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Invalid project slug.'
  )

const objectIdSchema = z
  .string()
  .regex(
    /^[a-f0-9]{24}$/i,
    'Invalid MongoDB document ID.'
  )

const dateSchema = z
  .union([
    z.iso.date(),
    z.iso.datetime({ offset: true }),
  ])
  .transform((value) => new Date(value))
  .nullable()

const textArray = (maxItems, maxLength) =>
  z.array(
    z.string().trim().min(1).max(maxLength)
  ).max(maxItems)

// ========================================
// MEDIA VALIDATION
// ========================================

const mediaSchema = z.strictObject({
  url: urlSchema.refine(
    (value) => value.length > 0,
    'Media URL is required.'
  ),

  publicId: z.string().trim().max(500).optional(),

  alt: z.string().trim().max(250).optional(),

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
// PROJECT LINKS
// ========================================

const linksSchema = z.strictObject({
  github: urlSchema.optional(),

  liveDemo: urlSchema.optional(),

  documentation: urlSchema.optional(),
})

// ========================================
// CASE STUDY
// ========================================

const caseStudySchema = z.strictObject({

    type: z.string().trim().max(150).optional(),

  role: z.string().trim().max(150).optional(),

  context: z.string().trim().max(250).optional(),

  tagline: z.string().trim().max(500).optional(),

  architectureStatus: z.string().trim().max(250).optional(),

  stack: textArray(30, 500).optional(),

  overview: z.string().trim().max(10000).optional(),

  problem: z.string().trim().max(10000).optional(),

  solution: z.string().trim().max(10000).optional(),

  architecture: z.string().trim().max(10000).optional(),

  timeline: z.string().trim().max(5000).optional(),

  features: textArray(30, 500).optional(),

  challenges: textArray(30, 1000).optional(),

  learnings: textArray(30, 1000).optional(),
})

// ========================================
// CREATE PROJECT
// ========================================

export const createProjectSchema = z.strictObject({
  title: z.string().trim().min(3).max(150),

  slug: slugSchema.optional(),

  shortDescription: z.string().trim().min(1).max(300),

  description: z.string().trim().max(15000).optional(),

  category: z.enum(PROJECT_CATEGORIES),

  technologies: textArray(30, 80).optional(),

  coverImage: mediaSchema.nullable().optional(),

  gallery: z.array(mediaSchema).max(20).optional(),

  links: linksSchema.optional(),

  caseStudy: caseStudySchema.optional(),

  featured: z.boolean().optional(),

  status: z.enum(PROJECT_STATUS).optional(),

  displayOrder: z.number().int().min(0).max(100000).optional(),

  startDate: dateSchema.optional(),

  endDate: dateSchema.optional(),
})

// ========================================
// UPDATE PROJECT
// ========================================

export const updateProjectSchema = createProjectSchema
  .omit({
    slug: true,
  })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: 'At least one update field is required.',
    }
  )

// ========================================
// PARAMETER VALIDATION
// ========================================

export const projectIdParamsSchema = z.strictObject({
  id: objectIdSchema,
})

export const projectSlugParamsSchema = z.strictObject({
  slug: slugSchema,
})

// ========================================
// QUERY VALIDATION
// ========================================

const booleanQuerySchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')

const paginationSchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(12),

  search: z.string().trim().max(100).optional(),

  category: z.enum(PROJECT_CATEGORIES).optional(),

  status: z.enum(PROJECT_STATUS).optional(),

  featured: booleanQuerySchema.optional(),

  sort: z.enum([
    'display-order',
    'newest',
    'oldest',
    'title-asc',
    'title-desc',
  ]).default('display-order'),
})

export const publicProjectQuerySchema = paginationSchema

export const adminProjectQuerySchema =
  paginationSchema.extend({
    publicationStatus: z
      .enum(Object.values(CONTENT_STATUS))
      .optional(),
  })

export const featuredProjectQuerySchema = z.strictObject({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(12)
    .default(6),
})