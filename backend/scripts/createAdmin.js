import {
  connectDatabase,
  disconnectDatabase,
} from '../config/database.js'



import {
  createAdminSchema,
} from '../validators/authValidator.js'

import {
  hashPassword,
} from '../utils/password.js'

async function createAdmin() {
  try {
    const result = createAdminSchema.safeParse({
      name: process.env.ADMIN_BOOTSTRAP_NAME,

      email: process.env.ADMIN_BOOTSTRAP_EMAIL,

      password: process.env.ADMIN_BOOTSTRAP_PASSWORD,
    })

    if (!result.success) {
      console.error(
        'Invalid administrator details.'
      )

      for (const issue of result.error.issues) {
        console.error(
          `${issue.path.join('.')}: ${issue.message}`
        )
      }

      process.exitCode = 1
      return
    }

    await connectDatabase()

// Import models after MongoDB is connected
const { User } = await import('../models/index.js')

// Verify the model's database connection
if (User.db.readyState !== 1 || !User.db.db) {
  throw new Error('User model database connection is not ready.')
}

console.log('User model database connection: Ready')

// Initialize collection and indexes
await User.init()

console.log('User model initialized successfully.')

    const existingAdmin = await User.exists({
      role: 'admin',
    })

    if (existingAdmin) {
      console.error(
        'An administrator account already exists. No changes were made.'
      )

      process.exitCode = 1
      return
    }

    const {
      name,
      email,
      password,
    } = result.data

    const passwordHash = await hashPassword(password)

    await User.create({
      name,

      email,

      passwordHash,

      role: 'admin',

      isActive: true,

      passwordChangedAt: new Date(),

      tokenVersion: 0,
    })

    console.log('-----------------------------------')
    console.log('Administrator account created')
    console.log('Role: admin')
    console.log('Account status: Active')
    console.log('Password storage: Bcrypt hash')
    console.log('Result: SUCCESS')
    console.log('-----------------------------------')
  } catch (error) {
  console.error('Administrator creation failed.')

  console.error('Error name:', error.name)

  console.error('Error message:', error.message)

  console.error(
    'Error location:',
    error.stack?.split('\n').slice(1, 6).join('\n')
  )

  process.exitCode = 1

  } finally {
    delete process.env.ADMIN_BOOTSTRAP_PASSWORD

    await disconnectDatabase()
  }
}

await createAdmin()