import mongoose from 'mongoose'

import {
  MESSAGE_STATUS,
  INQUIRY_TYPES,
} from '../constants/modelConstants.js'

import {
  isValidEmail,
  schemaOptions,
} from './shared/schemaHelpers.js'

const messageSchema = new mongoose.Schema(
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
      trim: true,
      lowercase: true,
      maxlength: 254,
      validate: {
        validator: isValidEmail,
        message: 'Invalid email address.',
      },
    },

    inquiryType: {
      type: String,
      required: true,
      enum: INQUIRY_TYPES,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: MESSAGE_STATUS,
      default: 'unread',
    },

    starred: {
      type: Boolean,
      default: false,
    },

    adminNotes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
      select: false,
    },

    readAt: {
      type: Date,
      default: null,
    },

    repliedAt: {
      type: Date,
      default: null,
    },
  },

  schemaOptions('messages')
)

messageSchema.index({
  status: 1,
  createdAt: -1,
})

messageSchema.index({
  starred: 1,
  createdAt: -1,
})

export default mongoose.models.Message ||
  mongoose.model('Message', messageSchema)