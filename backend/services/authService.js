import { randomBytes } from 'node:crypto'

import ApiError from '../utils/ApiError.js'

import {
  hashPassword,
  verifyPassword,
} from '../utils/password.js'

import {
  createSessionToken,
} from '../utils/sessionToken.js'

import {
  authRepository,
} from '../repositories/authRepository.js'

let dummyHashPromise

function getDummyHash() {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword(
      randomBytes(32).toString('hex')
    )
  }

  return dummyHashPromise
}

export function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function loginAdmin(
  credentials,
  config,
  repository = authRepository
) {
  const dummyHash = await getDummyHash()

  const user = await repository.findByEmail(
    credentials.email
  )

  const validPassword = await verifyPassword(
    credentials.password,
    user?.passwordHash || dummyHash
  )

  if (
    !user ||
    !validPassword ||
    !user.isActive ||
    user.role !== 'admin'
  ) {
    throw new ApiError(
      401,
      'Invalid email or password.'
    )
  }

  await repository.recordLogin(user._id)

  const session = createSessionToken(user, config)

  return {
    user: publicUser(user),
    ...session,
  }
}