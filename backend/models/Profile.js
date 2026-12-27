import mongoose from 'mongoose'

import {
  SOCIAL_PLATFORMS,
} from '../constants/modelConstants.js'

import {
  isValidEmail,
  urlField,
  displayOrderField,
  schemaOptions,
} from './shared/schemaHelpers.js'

import mediaSchema from './shared/mediaSchema.js'

const { Schema } = mongoose

// ========================================
// SOCIAL LINKS
// ========================================

const socialLinkSchema = new Schema(
  {
    platform: {
      type: String,
      required: true,
      enum: SOCIAL_PLATFORMS,
    },

    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    url: urlField(),

    enabled: {
      type: Boolean,
      default: true,
    },

    displayOrder: displayOrderField(),
  },
  {
    _id: false,
    strict: 'throw',
  }
)

socialLinkSchema.pre('validate', function () {
  if (this.enabled && !this.url) {
    this.invalidate(
      'url',
      'Enabled social links require a URL.'
    )
  }
})

// ========================================
// PROFILE SCHEMA
// ========================================

const profileSchema = new Schema(
  {
    key: {
      type: String,
      enum: ['main'],
      default: 'main',
      unique: true,
      immutable: true,
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    initials: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 5,
    },

    professionalTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    headline: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },

    biography: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: '',
    },

    location: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      validate: {
        validator: isValidEmail,
        message: 'Invalid contact email.',
      },
    },

    profileImage: {
      type: mediaSchema,
      default: undefined,
    },

    availability: {
      isAvailable: {
        type: Boolean,
        default: true,
      },

      message: {
        type: String,
        trim: true,
        maxlength: 200,
        default: 'Open to opportunities',
      },
    },

    resume: {
      url: urlField(),

      publicId: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
      },

      fileName: {
        type: String,
        trim: true,
        maxlength: 200,
        default: '',
      },

      updatedAt: {
        type: Date,
        default: null,
      },
    },

    socialLinks: {
      type: [socialLinkSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= 15,
        message: 'Maximum 15 social links allowed.',
      },
    },

    seo: {
      title: {
        type: String,
        trim: true,
        maxlength: 100,
        default: '',
      },

      description: {
        type: String,
        trim: true,
        maxlength: 300,
        default: '',
      },

      keywords: {
        type: [{
          type: String,
          trim: true,
          maxlength: 80,
        }],
        default: [],
      },

      ogImage: urlField(),
    },
  },

  schemaOptions('profiles')
)

export default mongoose.models.Profile ||
  mongoose.model('Profile', profileSchema)