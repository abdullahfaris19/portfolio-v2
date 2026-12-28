import mongoose from 'mongoose'

import {
  EMPLOYMENT_TYPES,
} from '../constants/modelConstants.js'

import {
  urlField,
  displayOrderField,
  publicationField,
  schemaOptions,
} from './shared/schemaHelpers.js'

import mediaSchema from './shared/mediaSchema.js'

const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    employmentType: {
      type: String,
      required: true,
      enum: EMPLOYMENT_TYPES,
    },

    location: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },

    workMode: {
      type: String,
      enum: [
        'remote',
        'onsite',
        'hybrid',
        'unspecified',
      ],
      default: 'unspecified',
    },

    companyWebsite: urlField(),

    companyLogo: {
      type: mediaSchema,
      default: undefined,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    isCurrent: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    responsibilities: {
      type: [{
        type: String,
        trim: true,
        maxlength: 1000,
      }],
      default: [],
    },

    achievements: {
      type: [{
        type: String,
        trim: true,
        maxlength: 1000,
      }],
      default: [],
    },

    technologies: {
      type: [{
        type: String,
        trim: true,
        maxlength: 80,
      }],
      default: [],
    },

    relatedProjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
    }],

    publicationStatus: publicationField(),

    displayOrder: displayOrderField(),
  },

  {
  ...schemaOptions('experiences'),
  optimisticConcurrency: true,
}
)

experienceSchema.pre('validate', function () {
  if (this.isCurrent && this.endDate) {
    this.invalidate(
      'endDate',
      'Current experience cannot have an end date.'
    )
  }

  if (!this.isCurrent && !this.endDate) {
    this.invalidate(
      'endDate',
      'End date is required for completed experience.'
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

experienceSchema.index({
  publicationStatus: 1,
  displayOrder: 1,
  startDate: -1,
})

export default mongoose.models.Experience ||
  mongoose.model('Experience', experienceSchema)