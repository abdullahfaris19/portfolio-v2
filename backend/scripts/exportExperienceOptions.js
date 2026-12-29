import { z } from 'zod'

import {
  mkdir,
  writeFile,
} from 'node:fs/promises'

import { fileURLToPath } from 'node:url'

import {
  createExperienceSchema,
  updateExperienceSchema,
  adminExperienceQuerySchema,
} from '../validators/experienceValidator.js'

const fieldOrder = [
  'company',
  'role',
  'employmentType',
  'workMode',
  'location',
  'startDate',
  'isCurrent',
  'endDate',
  'description',
  'responsibilities',
  'achievements',
  'technologies',
  'skills',
  'companyWebsite',
  'companyLogo',
  'relatedProjects',
  'featured',
  'displayOrder',
]

const forbiddenFields = new Set([
  '_id',
  'id',
  '__v',
  'publicationStatus',
  'publishedAt',
  'createdAt',
  'updatedAt',
])

function getJsonSchema(schema) {
  const result = z.toJSONSchema(schema, {
    io: 'input',
    unrepresentable: 'any',
  })

  if (!result.properties) {
    throw new Error(
      'Expected an object schema with properties.'
    )
  }

  return result
}

function getDefinition(property) {
  if (typeof property.type === 'string') {
    return property
  }

  if (Array.isArray(property.type)) {
    const types = property.type.filter(
      (type) => type !== 'null'
    )

    if (types.length === 1) {
      return {
        ...property,
        type: types[0],
      }
    }
  }

  const alternatives =
    property.anyOf || property.oneOf || []

  const nonNull = alternatives.filter(
    (item) => item.type !== 'null'
  )

  if (nonNull.length === 1) {
    return nonNull[0]
  }

  if (
    nonNull.length > 0 &&
    nonNull.every((item) => item.type === 'string')
  ) {
    return { type: 'string' }
  }

  return property
}

function exportFields(schema) {
  const json = getJsonSchema(schema)

  return Object.entries(json.properties)
    .map(([name, property]) => {
      if (forbiddenFields.has(name)) {
        throw new Error(
          `Unexpected editable field: ${name}`
        )
      }

      const validator = schema.shape[name]

      const definition = getDefinition(property)

      let kind

      if (['startDate', 'endDate'].includes(name)) {
        if (
          !validator.safeParse('2026-01-01').success
        ) {
          throw new Error(
            `${name} does not accept ISO calendar dates.`
          )
        }

        kind = 'date'

      } else if (
  name === 'companyLogo' &&
  validator.safeParse({
    url: 'https://example.com/logo.webp',
  }).success
) {
  kind = 'media-url'

} else if (name === 'relatedProjects') {
  kind = 'string-array'

      } else if (Array.isArray(definition.enum)) {
        kind = 'select'

      } else if (definition.type === 'string') {
        kind = 'text'

      } else if (definition.type === 'boolean') {
        kind = 'boolean'

      } else if (
        ['integer', 'number'].includes(definition.type)
      ) {
        kind = 'number'

      } else if (
        definition.type === 'array' &&
        definition.items?.type === 'string'
      ) {
        kind = 'string-array'

      } else {
        throw new Error(
          `Unsupported experience field: ${name}`
        )
      }

      return {
        name,
        kind,

        required:
          json.required?.includes(name) ?? false,

        options: definition.enum,

        default: property.default,

        minLength: definition.minLength,

        maxLength: definition.maxLength,

        pattern: definition.pattern,

        minimum: definition.minimum,

        maximum: definition.maximum,

        integer:
          definition.type === 'integer',

        minItems: definition.minItems,

        maxItems: definition.maxItems,

        itemMaxLength:
          definition.items?.maxLength,

        acceptsEmpty:
          validator.safeParse('').success,

        acceptsNull:
          validator.safeParse(null).success,
      }
    })
    .sort((a, b) => {
      function position(name) {
        const index = fieldOrder.indexOf(name)

        return index < 0 ? 999 : index
      }

      return position(a.name) - position(b.name)
    })
}

try {
  const createFields =
    exportFields(createExperienceSchema)

  const updateFields =
    exportFields(updateExperienceSchema)

  const query =
    getJsonSchema(adminExperienceQuerySchema)

  function findCreateField(name) {
    return createFields.find(
      (field) => field.name === name
    )
  }

  const employmentTypes =
    findCreateField('employmentType')?.options

  const workModes =
    findCreateField('workMode')?.options

  if (!employmentTypes?.length || !workModes?.length) {
    throw new Error(
      'Employment type or work mode options are missing.'
    )
  }

  for (const name of [
    'startDate',
    'endDate',
    'isCurrent',
  ]) {
    if (
      !createFields.some((field) => field.name === name) ||
      !updateFields.some((field) => field.name === name)
    ) {
      throw new Error(
        `Missing required date workflow field: ${name}`
      )
    }
  }

  const updateEndDate = updateFields.find(
    (field) => field.name === 'endDate'
  )

  if (!updateEndDate?.acceptsNull) {
    throw new Error(
      'The update validator does not accept null end dates.'
    )
  }

  const config = {
    createFields,
    updateFields,

    filters: {
      employmentTypes:
        query.properties.employmentType
          ? query.properties.employmentType.enum ||
            employmentTypes
          : [],

      workModes:
        query.properties.workMode
          ? query.properties.workMode.enum ||
            workModes
          : [],

      publicationStatuses:
        query.properties.publicationStatus?.enum ||
        ['draft', 'published', 'archived'],

      sorts:
        query.properties.sort?.enum || [],

      currentSupported:
        Boolean(query.properties.isCurrent),

      featuredSupported:
        Boolean(query.properties.featured),

      searchMaxLength:
        query.properties.search?.maxLength || 100,
    },
  }

  const directory = new URL(
    '../../frontend/src/config/',
    import.meta.url
  )

  await mkdir(directory, {
    recursive: true,
  })

  const destination = new URL(
    'experienceOptions.json',
    directory
  )

  await writeFile(
    destination,
    `${JSON.stringify(config, null, 2)}\n`,
    'utf8'
  )

  console.log('-----------------------------------')
  console.log('Experience Configuration Export')
  console.log('-----------------------------------')

  console.log(
    'Create fields:',
    createFields.map((field) => field.name)
  )

  console.log(
    'Update fields:',
    updateFields.map((field) => field.name)
  )

  console.log(
    'Employment types:',
    employmentTypes
  )

  console.log('Work modes:', workModes)

  console.log(
    'Generated:',
    fileURLToPath(destination)
  )

  console.log('FINAL RESULT: PASSED')

} catch (error) {
  console.error(
    'Configuration export failed:',
    error.message
  )

  process.exitCode = 1
}