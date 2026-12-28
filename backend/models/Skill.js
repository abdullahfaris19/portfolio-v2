import mongoose from 'mongoose'

import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../constants/modelConstants.js'

import {
  createSlug,
  urlField,
  displayOrderField,
  publicationField,
  schemaOptions,
} from './shared/schemaHelpers.js'

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
    },

    level: {
      type: String,
      enum: SKILL_LEVELS,
      default: 'beginner',
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    iconKey: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },

    iconUrl: urlField(),

    color: {
      type: String,
      default: '#34D399',
      match: /^#[0-9A-Fa-f]{6}$/,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    publicationStatus: publicationField(),

    displayOrder: displayOrderField(),
  },

  {
  ...schemaOptions('skills'),
  optimisticConcurrency: true,
}
)

skillSchema.pre('validate', function () {
  if (!this.slug && this.name) {
    this.slug = createSlug(this.name)
  }
})

skillSchema.index({
  publicationStatus: 1,
  category: 1,
  displayOrder: 1,
})

export default mongoose.models.Skill ||
  mongoose.model('Skill', skillSchema)