import { test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

process.env.NODE_ENV = 'test'

mongoose.set('bufferCommands', false)
mongoose.set('autoCreate', false)
mongoose.set('autoIndex', false)

const {
  Project,
  Skill,
  Experience,
  Education,
  User,
  Message,
  Profile,
} = await import('../models/index.js')

const {
  createSlug,
  isValidHttpUrl,
} = await import(
  '../models/shared/schemaHelpers.js'
)

// ========================================
// TEST FIXTURES
// ========================================

function projectData() {
  return {
    title: 'Velora Coffee',
    shortDescription: 'Interactive coffee shop website.',
    category: 'frontend',
    technologies: ['React', 'GSAP'],
  }
}

function skillData() {
  return {
    name: 'React',
    category: 'frontend',
    level: 'intermediate',
  }
}

function experienceData() {
  return {
    company: 'Example Company',
    role: 'Developer Intern',
    employmentType: 'internship',
    startDate: new Date('2026-12-04'),
    isCurrent: true,
  }
}

function educationData() {
  return {
    institution: 'Example University',
    qualification: 'Bachelor of Science',
    type: 'degree',
    startYear: 2023,
    endYear: 2027,
  }
}

function userData() {
  return {
    name: 'Test Administrator',
    email: 'ADMIN@example.com',

    // Format-only test fixture.
    // Not a real password hash or usable account.
    passwordHash: '$2b$12$' + 'A'.repeat(53),
  }
}

function messageData() {
  return {
    name: 'Test Visitor',
    email: 'visitor@example.com',
    inquiryType: 'general',
    subject: 'Portfolio inquiry',
    message: 'This is a model validation test.',
  }
}

function profileData() {
  return {
    name: 'Test Developer',
    initials: 'TD',
    professionalTitle: 'Software Developer',
    email: 'developer@example.com',
  }
}

// ========================================
// SHARED HELPERS
// ========================================

test('Slug helper creates URL-friendly text', () => {
  assert.equal(
    createSlug('Velora Coffee Website!'),
    'velora-coffee-website'
  )
})

test('URL helper rejects unsafe protocols', () => {
  assert.equal(
    isValidHttpUrl('javascript:alert(1)'),
    false
  )

  assert.equal(
    isValidHttpUrl('https://example.com'),
    true
  )
})

// ========================================
// PROJECT MODEL
// ========================================

test('Project validates and generates slug', async () => {
  const project = new Project(projectData())

  await project.validate()

  assert.equal(project.slug, 'velora-coffee')
  assert.equal(project.publicationStatus, 'draft')
  assert.equal(project.featured, false)
})

test('Project requires title', async () => {
  const data = projectData()

  delete data.title

  const project = new Project(data)

  await assert.rejects(
    project.validate(),
    (error) => Boolean(error.errors?.title)
  )
})

test('Project rejects invalid category', async () => {
  const project = new Project({
    ...projectData(),
    category: 'invalid-category',
  })

  await assert.rejects(
    project.validate(),
    (error) => Boolean(error.errors?.category)
  )
})

test('Project rejects invalid demo URL', async () => {
  const project = new Project({
    ...projectData(),
    links: {
      liveDemo: 'invalid-url',
    },
  })

  await assert.rejects(
    project.validate(),
    (error) =>
      Boolean(error.errors?.['links.liveDemo'])
  )
})

test('Project rejects reversed dates', async () => {
  const project = new Project({
    ...projectData(),
    startDate: new Date('2026-12-20'),
    endDate: new Date('2026-12-01'),
  })

  await assert.rejects(
    project.validate(),
    (error) => Boolean(error.errors?.endDate)
  )
})

// ========================================
// SKILL MODEL
// ========================================

test('Skill validates and generates slug', async () => {
  const skill = new Skill(skillData())

  await skill.validate()

  assert.equal(skill.slug, 'react')
  assert.equal(skill.level, 'intermediate')
})

test('Skill rejects invalid proficiency', async () => {
  const skill = new Skill({
    ...skillData(),
    level: 'invalid',
  })

  await assert.rejects(
    skill.validate(),
    (error) => Boolean(error.errors?.level)
  )
})

test('Skill rejects invalid color', async () => {
  const skill = new Skill({
    ...skillData(),
    color: 'green',
  })

  await assert.rejects(
    skill.validate(),
    (error) => Boolean(error.errors?.color)
  )
})

// ========================================
// EXPERIENCE MODEL
// ========================================

test('Current experience validates', async () => {
  const experience = new Experience(
    experienceData()
  )

  await experience.validate()

  assert.equal(experience.isCurrent, true)
  assert.equal(experience.endDate, null)
})

test('Current experience rejects end date', async () => {
  const experience = new Experience({
    ...experienceData(),
    endDate: new Date('2027-01-01'),
  })

  await assert.rejects(
    experience.validate(),
    (error) => Boolean(error.errors?.endDate)
  )
})

test('Completed experience requires end date', async () => {
  const experience = new Experience({
    ...experienceData(),
    isCurrent: false,
  })

  await assert.rejects(
    experience.validate(),
    (error) => Boolean(error.errors?.endDate)
  )
})

// ========================================
// EDUCATION MODEL
// ========================================

test('Education validates successfully', async () => {
  const education = new Education(
    educationData()
  )

  await education.validate()

  assert.equal(education.endYear, 2027)
})

test('Education rejects reversed years', async () => {
  const education = new Education({
    ...educationData(),
    startYear: 2027,
    endYear: 2023,
  })

  await assert.rejects(
    education.validate(),
    (error) => Boolean(error.errors?.endYear)
  )
})

// ========================================
// USER MODEL
// ========================================

test('User normalizes email and defaults to admin', async () => {
  const user = new User(userData())

  await user.validate()

  assert.equal(user.email, 'admin@example.com')
  assert.equal(user.role, 'admin')
  assert.equal(user.isActive, true)
})

test('User rejects plaintext password field value', async () => {
  const user = new User({
    ...userData(),
    passwordHash: 'plaintext-password',
  })

  await assert.rejects(
    user.validate(),
    (error) =>
      Boolean(error.errors?.passwordHash)
  )
})

test('User hides sensitive JSON fields', () => {
  const user = new User(userData())

  const result = user.toJSON()

  assert.equal(result.passwordHash, undefined)
  assert.equal(result.tokenVersion, undefined)
})

test('User hides sensitive object fields', () => {
  const user = new User(userData())

  const result = user.toObject()

  assert.equal(result.passwordHash, undefined)
  assert.equal(result.tokenVersion, undefined)
})

test('User rejects unauthorized role', async () => {
  const user = new User({
    ...userData(),
    role: 'super-admin',
  })

  await assert.rejects(
    user.validate(),
    (error) => Boolean(error.errors?.role)
  )
})

// ========================================
// MESSAGE MODEL
// ========================================

test('Message defaults to unread', async () => {
  const message = new Message(messageData())

  await message.validate()

  assert.equal(message.status, 'unread')
  assert.equal(message.starred, false)
})

test('Message rejects invalid email', async () => {
  const message = new Message({
    ...messageData(),
    email: 'invalid-email',
  })

  await assert.rejects(
    message.validate(),
    (error) => Boolean(error.errors?.email)
  )
})

test('Message rejects short content', async () => {
  const message = new Message({
    ...messageData(),
    message: 'Hi',
  })

  await assert.rejects(
    message.validate(),
    (error) => Boolean(error.errors?.message)
  )
})

test('Message rejects invalid inquiry type', async () => {
  const message = new Message({
    ...messageData(),
    inquiryType: 'invalid',
  })

  await assert.rejects(
    message.validate(),
    (error) =>
      Boolean(error.errors?.inquiryType)
  )
})

// ========================================
// PROFILE MODEL
// ========================================

test('Profile defaults to main singleton key', async () => {
  const profile = new Profile(profileData())

  await profile.validate()

  assert.equal(profile.key, 'main')
})

test('Profile rejects invalid singleton key', async () => {
  const profile = new Profile({
    ...profileData(),
    key: 'secondary',
  })

  await assert.rejects(
    profile.validate(),
    (error) => Boolean(error.errors?.key)
  )
})

test('Enabled social link requires URL', async () => {
  const profile = new Profile({
    ...profileData(),
    socialLinks: [{
      platform: 'github',
      label: 'GitHub',
      enabled: true,
    }],
  })

  await assert.rejects(
    profile.validate(),
    (error) =>
      Boolean(error.errors?.['socialLinks.0.url'])
  )
})

// ========================================
// SHARED MODEL CONFIGURATION
// ========================================

test('All models use timestamps', () => {
  const models = [
    Project,
    Skill,
    Experience,
    Education,
    User,
    Message,
    Profile,
  ]

  for (const Model of models) {
    assert.equal(
      Model.schema.options.timestamps,
      true
    )
  }
})

test('All models use expected collection names', () => {
  const expected = [
    [Project, 'projects'],
    [Skill, 'skills'],
    [Experience, 'experiences'],
    [Education, 'educations'],
    [User, 'users'],
    [Message, 'messages'],
    [Profile, 'profiles'],
  ]

  for (const [Model, collection] of expected) {
    assert.equal(
      Model.collection.name,
      collection
    )
  }
})