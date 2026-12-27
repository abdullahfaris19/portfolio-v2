import { Schema } from 'mongoose'

import {
  isValidHttpUrl,
} from './schemaHelpers.js'

const mediaSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
      validate: {
        validator: isValidHttpUrl,
        message: 'Invalid media URL.',
      },
    },

    publicId: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    alt: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },

    width: {
      type: Number,
      min: 1,
      validate: Number.isInteger,
    },

    height: {
      type: Number,
      min: 1,
      validate: Number.isInteger,
    },

    format: {
      type: String,
      enum: [
        'jpg',
        'jpeg',
        'png',
        'webp',
        'avif',
        'gif',
        'svg',
      ],
    },
  },
  {
    _id: false,
    strict: 'throw',
  }
)

export default mediaSchema