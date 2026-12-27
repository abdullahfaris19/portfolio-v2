import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

import {
  connectDatabase,
  disconnectDatabase,
} from '../config/database.js'

import { env } from '../config/env.js'

import {
  Project,
  Skill,
  Experience,
  Education,
  User,
  Message,
  Profile,
} from '../models/index.js'

const models = [
  Project,
  Skill,
  Experience,
  Education,
  User,
  Message,
  Profile,
]

async function checkModels() {
  let testProjectId = null

  try {
    if (
      env.NODE_ENV !== 'development' ||
      env.MONGODB_DB_NAME !== 'portfolio_v2'
    ) {
      throw new Error(
        'Live model check is restricted to the portfolio development database.'
      )
    }

    console.log('')
    console.log('Connecting to MongoDB...')
    console.log('')

    await connectDatabase()

    // ========================================
    // INITIALIZE COLLECTIONS AND INDEXES
    // ========================================

    console.log('Initializing database models...')

    for (const Model of models) {
      await Model.createCollection()

      await Model.createIndexes()

      console.log(
        `[PASS] ${Model.modelName}: ${Model.collection.name}`
      )
    }

    // ========================================
    // CREATE TEMPORARY PROJECT
    // ========================================

    const uniqueId = randomUUID()

    const project = new Project({
      title: 'Temporary Model Diagnostic',
      slug: `diagnostic-${uniqueId}`,
      shortDescription: 'Temporary database verification record.',
      category: 'other',
      status: 'in-progress',
      publicationStatus: 'draft',
      featured: false,
      technologies: ['MongoDB', 'Mongoose'],
    })

    testProjectId = project._id

    await project.save()

    assert.ok(project.createdAt)
    assert.ok(project.updatedAt)

    console.log('[PASS] Create project')

    // ========================================
    // READ
    // ========================================

    const savedProject = await Project.findById(
      testProjectId
    )

    assert.ok(savedProject)

    assert.equal(
      savedProject.title,
      'Temporary Model Diagnostic'
    )

    console.log('[PASS] Read project')

    // ========================================
    // UPDATE
    // ========================================

    savedProject.status = 'completed'

    await savedProject.save()

    const updatedProject = await Project.findById(
      testProjectId
    )

    assert.equal(
      updatedProject.status,
      'completed'
    )

    console.log('[PASS] Update project')

    // ========================================
    // UNIQUE SLUG VERIFICATION
    // ========================================

    await assert.rejects(
      Project.create({
        title: 'Duplicate Diagnostic',
        slug: project.slug,
        shortDescription: 'Duplicate slug test.',
        category: 'other',
      }),

      (error) => error.code === 11000
    )

    console.log('[PASS] Unique slug index')

    // ========================================
    // DELETE
    // ========================================

    const deletion = await Project.deleteOne({
      _id: testProjectId,
    })

    assert.equal(deletion.deletedCount, 1)

    const deletedProject = await Project.findById(
      testProjectId
    )

    assert.equal(deletedProject, null)

    testProjectId = null

    console.log('[PASS] Delete project')

    // ========================================
    // FINAL REPORT
    // ========================================

    console.log('')
    console.log('-----------------------------------')
    console.log('Database Model Verification')
    console.log('-----------------------------------')
    console.log('Models initialized: 7')
    console.log('Create: PASSED')
    console.log('Read: PASSED')
    console.log('Update: PASSED')
    console.log('Delete: PASSED')
    console.log('Unique index: PASSED')
    console.log('Temporary record removed: YES')
    console.log('Result: PASSED')
    console.log('-----------------------------------')

  } catch (error) {
    console.error('Model verification failed.')
    console.error('Error type:', error.name)

    if (error.code) {
      console.error('Error code:', error.code)
    }

    process.exitCode = 1

  } finally {
    if (testProjectId) {
      try {
        await Project.deleteOne({
          _id: testProjectId,
        })

        console.log(
          'Temporary diagnostic cleanup completed.'
        )

      } catch {
        console.error(
          'Temporary diagnostic cleanup failed.'
        )

        console.error(
          'Diagnostic document ID:',
          String(testProjectId)
        )

        process.exitCode = 1
      }
    }

    try {
      await disconnectDatabase()
    } catch {
      console.error('Database disconnection failed.')
      process.exitCode = 1
    }
  }
}

await checkModels()