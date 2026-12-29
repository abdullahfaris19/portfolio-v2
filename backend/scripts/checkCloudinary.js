import 'dotenv/config'

import {
  getCloudinary,
  isCloudinaryConfigured,
} from '../config/cloudinary.js'

async function checkCloudinary() {
  console.log('')
  console.log('Checking Cloudinary connection...')

  if (!isCloudinaryConfigured()) {
    console.error(
      'Required Cloudinary environment variables are missing.'
    )

    process.exitCode = 1
    return
  }

  const startedAt = Date.now()

  try {
    const cloudinary = getCloudinary()

    const result = await cloudinary.api.ping()

    if (result.status !== 'ok') {
      throw new Error('Unexpected Cloudinary status.')
    }

    const duration = Date.now() - startedAt

    console.log('')
    console.log('-----------------------------------')
    console.log('Cloudinary Connection Report')
    console.log('-----------------------------------')
    console.log('Credentials configured: true')
    console.log('API reachable: true')
    console.log('Connection time:', `${duration}ms`)
    console.log('Result: PASSED')
    console.log('-----------------------------------')

  } catch (error) {
    console.error('')
    console.error('Cloudinary connection failed.')

    if (Number.isInteger(error.http_code)) {
      console.error('HTTP status:', error.http_code)
    }

    console.error(
      'Check your credentials and internet connection.'
    )

    console.error('Result: FAILED')

    process.exitCode = 1
  }
}

await checkCloudinary()