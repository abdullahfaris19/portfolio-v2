import { User } from '../models/index.js'

export const authRepository = {
  async findByEmail(email) {
    return User.findOne({ email })
      .select('+passwordHash +tokenVersion')
      .lean()
  },

  async findById(id) {
    return User.findById(id)
      .select('+tokenVersion')
      .lean()
  },

  async recordLogin(id) {
    return User.updateOne(
      { _id: id },
      {
        $set: {
          lastLoginAt: new Date(),
        },
      }
    )
  },

  async revokeSessions(id, tokenVersion) {
    return User.updateOne(
      {
        _id: id,
        tokenVersion,
      },
      {
        $inc: {
          tokenVersion: 1,
        },
      }
    )
  },
}