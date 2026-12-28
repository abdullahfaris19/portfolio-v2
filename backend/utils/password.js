import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

export async function hashPassword(password) {
  if (
    typeof password !== 'string' ||
    password.includes('\0') ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new Error('Invalid password length or format.')
  }

  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password, passwordHash) {
  if (
    typeof password !== 'string' ||
    typeof passwordHash !== 'string' ||
    password.includes('\0') ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return false
  }

  return bcrypt.compare(password, passwordHash)
}