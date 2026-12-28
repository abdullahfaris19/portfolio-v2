import mongoose from 'mongoose'

import {
  EDUCATION_TYPES,
} from '../constants/modelConstants.js'

import {
  urlField,
  displayOrderField,
  publicationField,
  schemaOptions,
} from './shared/schemaHelpers.js'

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    qualification: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },

    type: {
      type: String,
      required: true,
      enum: EDUCATION_TYPES,
    },

    startYear: {
      type: Number,
      min: 1900,
      max: 2200,
      validate: Number.isInteger,
    },

    endYear: {
      type: Number,
      min: 1900,
      max: 2200,
      validate: Number.isInteger,
    },

    status: {
      type: String,
      enum: [
        'in-progress',
        'completed',
        'paused',
      ],
      default: 'in-progress',
    },

    grade: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },

    achievements: {
      type: [{
        type: String,
        trim: true,
        maxlength: 500,
      }],
      default: [],
    },

    credentialUrl: urlField(),

    publicationStatus: publicationField(),

    displayOrder: displayOrderField(),
  },

  {
  ...schemaOptions('educations'),
  optimisticConcurrency: true,
}
)

educationSchema.pre('validate', function () {
  if (
    this.startYear &&
    this.endYear &&
    this.endYear < this.startYear
  ) {
    this.invalidate(
      'endYear',
      'End year cannot be before start year.'
    )
  }
})

educationSchema.index({
  publicationStatus: 1,
  displayOrder: 1,
  endYear: -1,
})

export default mongoose.models.Education ||
  mongoose.model('Education', educationSchema)