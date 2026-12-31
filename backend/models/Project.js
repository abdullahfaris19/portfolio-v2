import mongoose from 'mongoose'

import {
  PROJECT_CATEGORIES,
  PROJECT_STATUS,
} from '../constants/modelConstants.js'

import {
  createSlug,
  urlField,
  displayOrderField,
  publicationField,
  schemaOptions,
} from './shared/schemaHelpers.js'

import mediaSchema from './shared/mediaSchema.js'

const { Schema } = mongoose

// ========================================
// PROJECT CASE STUDY
// ========================================

const caseStudySchema = new Schema(
  {
        type: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    role: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    context: {
      type: String,
      trim: true,
      maxlength: 250,
    },

    tagline: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    architectureStatus: {
      type: String,
      trim: true,
      maxlength: 250,
    },

    stack: {
      type: [{
        type: String,
        trim: true,
        maxlength: 500,
      }],

      default: undefined,

      validate: {
        validator: items => items.length <= 30,
        message: 'Maximum 30 technology details allowed.',
      },
    },
    
    overview: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    problem: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    solution: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    architecture: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    timeline: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },

    features: {
      type: [{
        type: String,
        trim: true,
        maxlength: 500,
      }],
      default: [],
    },

    challenges: {
      type: [{
        type: String,
        trim: true,
        maxlength: 1000,
      }],
      default: [],
    },

    learnings: {
      type: [{
        type: String,
        trim: true,
        maxlength: 1000,
      }],
      default: [],
    },
  },
  {
    _id: false,
    strict: 'throw',
  }
)

// ========================================
// PROJECT SCHEMA
// ========================================

const projectSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required.'],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 15000,
      default: '',
    },

    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      required: true,
    },

    technologies: {
      type: [{
        type: String,
        trim: true,
        maxlength: 80,
      }],
      default: [],
      validate: {
        validator: (items) => items.length <= 30,
        message: 'Maximum 30 technologies allowed.',
      },
    },

    coverImage: {
      type: mediaSchema,
      default: undefined,
    },

    gallery: {
      type: [mediaSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= 20,
        message: 'Maximum 20 gallery images allowed.',
      },
    },

    links: {
      github: urlField(),
      liveDemo: urlField(),
      documentation: urlField(),
    },

    caseStudy: {
      type: caseStudySchema,
      default: () => ({}),
    },

    featured: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: PROJECT_STATUS,
      default: 'in-progress',
    },

    publicationStatus: publicationField(),

    displayOrder: displayOrderField(),

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },

  {
  ...schemaOptions('projects'),
  optimisticConcurrency: true,
}
)

// ========================================
// VALIDATION MIDDLEWARE
// ========================================

projectSchema.pre('validate', function () {
  if (!this.slug && this.title) {
    this.slug = createSlug(this.title)
  }

  if (this.slug === 'featured') {
  this.invalidate(
    'slug',
    'This project slug is reserved.'
  )
}

  if (
    this.startDate &&
    this.endDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate(
      'endDate',
      'End date cannot be before start date.'
    )
  }
})

// ========================================
// DATABASE INDEXES
// ========================================

projectSchema.index({
  publicationStatus: 1,
  featured: 1,
  displayOrder: 1,
})

projectSchema.index({
  publicationStatus: 1,
  category: 1,
  displayOrder: 1,
})

export default mongoose.models.Project ||
  mongoose.model('Project', projectSchema)