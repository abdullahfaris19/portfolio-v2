import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { z } from 'zod'

import {
  createEducationSchema,
  updateEducationSchema,
  adminEducationQuerySchema,
} from '../validators/educationValidator.js'

const outputPath = fileURLToPath(
  new URL(
    '../../frontend/src/config/educationOptions.json',
    import.meta.url
  )
)

const protectedFields = new Set([
  '_id',
  'id',
  '__v',
  'publicationStatus',
  'publishedAt',
  'createdAt',
  'updatedAt',
  'createdBy',
  'updatedBy',
  'revision',
])

function getVariants(definition) {
  return [
    definition,
    ...(definition.anyOf || []).flatMap(getVariants),
    ...(definition.oneOf || []).flatMap(getVariants),
  ]
}

function getType(definition) {
  if (Array.isArray(definition.type)) {
    return definition.type.find((type) => type !== 'null')
  }

  return definition.type
}

function describeField(name, validator) {
  const definition = z.toJSONSchema(validator, {
    io: 'input',
    unrepresentable: 'any',
  })

  const variants = getVariants(definition)

  const enumDefinition = variants.find(
    (item) => Array.isArray(item.enum)
      && item.enum.some((value) => value !== null)
  )

  const node = enumDefinition || variants.find(
    (item) => {
      const type = getType(item)

      return type
        && type !== 'null'
        && item.const !== ''
    }
  ) || definition

  const type = getType(node)

  const defaultResult = validator.safeParse(undefined)

  const field = {
    name,
    required: !defaultResult.success,
    acceptsNull: validator.safeParse(null).success,

    acceptsEmpty:
      validator.safeParse('').success,
  }

  if (
    defaultResult.success &&
    defaultResult.data !== undefined
  ) {
    field.defaultValue = defaultResult.data
  }

  if (enumDefinition) {
    field.kind = 'enum'

    field.options = enumDefinition.enum.filter(
      (value) => value !== null
    )

  } else if (
    validator.safeParse({
      url: 'https://example.com/image.webp',
    }).success
  ) {
    field.kind = 'media-url'

  } else if (type === 'string') {
    field.kind = 'string'

    field.minLength = node.minLength
    field.maxLength = node.maxLength
    field.pattern = node.pattern

    field.isUrl =
      ['uri', 'url'].includes(node.format)
      || /(url|website|link|logo|image)$/i.test(name)

  } else if (
    type === 'integer'
    || type === 'number'
  ) {
    field.kind = 'number'

    field.integer = type === 'integer'
    field.minimum = node.minimum
    field.maximum = node.maximum
    field.exclusiveMinimum = node.exclusiveMinimum
    field.exclusiveMaximum = node.exclusiveMaximum

  } else if (type === 'boolean') {
    field.kind = 'boolean'

  } else if (
    type === 'array'
    && getType(node.items || {}) === 'string'
  ) {
    field.kind = 'array'

    field.minItems = node.minItems
    field.maxItems = node.maxItems

    field.itemMinLength = node.items.minLength
    field.itemMaxLength = node.items.maxLength
    field.itemPattern = node.items.pattern

    field.acceptsEmptyArray =
      validator.safeParse([]).success

  } else {
    throw new Error(
      `Unsupported education field: ${name}`
    )
  }

  // MongoDB education years must use integer values.
  if (['startYear', 'endYear'].includes(name)) {
    field.integer = true
  }

  return field
}

function describeFields(schema) {
  if (!schema.shape) {
    throw new Error(
      'Expected an object-shaped education schema.'
    )
  }

  return Object.entries(schema.shape)
    .filter(([name]) => !protectedFields.has(name))
    .map(([name, validator]) =>
      describeField(name, validator)
    )
}

function describeFilters(schema) {
  const filters = {}

  for (const [name, validator] of Object.entries(
    schema.shape
  )) {
    if (['page', 'limit'].includes(name)) {
      continue
    }

    if (name === 'search') {
      const field = describeField(name, validator)

      filters[name] = {
        kind: 'search',
        maxLength: field.maxLength || 100,
      }

      continue
    }

    const definition = z.toJSONSchema(validator, {
      io: 'input',
      unrepresentable: 'any',
    })

    const enumDefinition = getVariants(
      definition
    ).find((item) => Array.isArray(item.enum))

    if (enumDefinition) {
      filters[name] = {
        kind: 'enum',
        options: enumDefinition.enum.filter(
          (value) => value !== null
        ),
      }

      continue
    }

    // Support boolean query filters without inventing
    // unsupported API parameters.
    const options = ['true', 'false'].filter(
      (value) => validator.safeParse(value).success
    )

    const rejectsUnknown =
      !validator.safeParse(
        '__invalid_filter_value__'
      ).success

    if (options.length === 2 && rejectsUnknown) {
      filters[name] = {
        kind: 'enum',
        options,
      }
    }
  }

  return filters
}

try {
  const configuration = {
    createFields: describeFields(
      createEducationSchema
    ),

    updateFields: describeFields(
      updateEducationSchema
    ),

    filters: describeFilters(
      adminEducationQuerySchema
    ),
  }

  for (const name of [
    'institution',
    'qualification',
    'startYear',
    'endYear',
  ]) {
    const exists = configuration.createFields.some(
      (field) => field.name === name
    )

    if (!exists) {
      throw new Error(
        `Expected education field is missing: ${name}`
      )
    }
  }

  mkdirSync(dirname(outputPath), {
    recursive: true,
  })

  writeFileSync(
    outputPath,
    JSON.stringify(configuration, null, 2) + '\n',
    'utf8'
  )

  console.log('-----------------------------------')
  console.log('Education Configuration Export')
  console.log('-----------------------------------')

  console.log(
    'Create fields:',
    configuration.createFields.length
  )

  console.log(
    'Update fields:',
    configuration.updateFields.length
  )

  console.log(
    'Supported filters:',
    Object.keys(configuration.filters).join(', ')
  )

  console.log('\nEducation configuration generated.')
  console.log('Result: PASSED')

} catch (error) {
  console.error(
    'Education configuration export failed:',
    error.message
  )

  process.exitCode = 1
}