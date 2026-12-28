import { z } from 'zod'

import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../constants/modelConstants.js'

import {
  requiredText,
  optionalText,
  urlSchema,
  displayOrderSchema,
  booleanQuerySchema,
  contentQuerySchema,
  publicationStatusSchema,
  createUpdateSchema,
} from './contentValidator.js'

// ========================================
// CREATE SKILL
// ========================================

export const createSkillSchema = z.strictObject({
  name: requiredText(80),

  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(100)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Invalid skill slug.'
    )
    .optional(),

  category: z.enum(SKILL_CATEGORIES),

  level: z.enum(SKILL_LEVELS).optional(),

  description: optionalText(1000),

  iconKey: optionalText(80),

  iconUrl: urlSchema.optional(),

  color: z
    .string()
    .regex(
      /^#[0-9A-Fa-f]{6}$/,
      'Invalid hexadecimal color.'
    )
    .optional(),

  featured: z.boolean().optional(),

  displayOrder: displayOrderSchema.optional(),
})

// ========================================
// UPDATE SKILL
// ========================================

export const updateSkillSchema =
  createUpdateSchema(
    createSkillSchema.omit({
      slug: true,
    })
  )

// ========================================
// PUBLIC QUERY
// ========================================

export const publicSkillQuerySchema =
  contentQuerySchema.extend({
    category: z.enum(SKILL_CATEGORIES).optional(),

    level: z.enum(SKILL_LEVELS).optional(),

    featured: booleanQuerySchema.optional(),
  })

// ========================================
// ADMIN QUERY
// ========================================

export const adminSkillQuerySchema =
  publicSkillQuerySchema.extend({
    publicationStatus:
      publicationStatusSchema.optional(),
  })

// ========================================
// GROUPED SKILLS QUERY
// ========================================

export const groupedSkillQuerySchema =
  z.strictObject({
    featured: booleanQuerySchema.optional(),

    level: z.enum(SKILL_LEVELS).optional(),
  })