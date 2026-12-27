import mongoose from 'mongoose'

import {
  USER_ROLES,
} from '../constants/modelConstants.js'

import {
  isValidEmail,
  schemaOptions,
} from './shared/schemaHelpers.js'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      validate: {
        validator: isValidEmail,
        message: 'Invalid email address.',
      },
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
      validate: {
        validator: (value) =>
          /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(
            value
          ),
        message: 'A valid bcrypt password hash is required.',
      },
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: 'admin',
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger,
      select: false,
    },
  },

  schemaOptions('users')
)

// ========================================
// PROTECT SENSITIVE FIELDS
// ========================================

function removeSensitiveFields(_document, result) {
  delete result.passwordHash
  delete result.tokenVersion
  delete result.__v

  return result
}

userSchema.set('toJSON', {
  virtuals: true,
  transform: removeSensitiveFields,
})

userSchema.set('toObject', {
  transform: removeSensitiveFields,
})

export default mongoose.models.User ||
  mongoose.model('User', userSchema)