import { z } from 'zod'

import {
  mkdir,
  writeFile,
} from 'node:fs/promises'

import {
  fileURLToPath,
} from 'node:url'

import {
  createSkillSchema,
  updateSkillSchema,
  adminSkillQuerySchema,
} from '../validators/skillValidator.js'

const fieldOrder = [
  'name',
  'slug',
  'category',
  'level',
  'description',
  'icon',
  'iconName',
  'iconUrl',
  'color',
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

function getFieldDefinition(property) {
  if (property.type) {
    return property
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
    return {
      type: 'string',
    }
  }

  return property
}

function createFields(schema) {
  const json = getJsonSchema(schema)

  const fields = Object.entries(
    json.properties
  ).map(([name, property]) => {
    if (forbiddenFields.has(name)) {
      throw new Error(
        `Unexpected editable field: ${name}`
      )
    }

    const definition =
      getFieldDefinition(property)

    const validator = schema.shape[name]

    let kind

    if (Array.isArray(definition.enum)) {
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
        `Unsupported skill form field: ${name}`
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

      integer: definition.type === 'integer',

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

  function position(name) {
    const index = fieldOrder.indexOf(name)

    return index === -1 ? 999 : index
  }

  return fields.sort(
    (a, b) =>
      position(a.name) - position(b.name)
  )
}

try {
  const createFieldsConfig =
    createFields(createSkillSchema)

  const updateFieldsConfig =
    createFields(updateSkillSchema)

  const query =
    getJsonSchema(adminSkillQuerySchema)

  const categories =
    createFieldsConfig.find(
      (field) => field.name === 'category'
    )?.options

  const levels =
    createFieldsConfig.find(
      (field) => field.name === 'level'
    )?.options

  if (!categories?.length || !levels?.length) {
    throw new Error(
      'Skill category or proficiency options are missing.'
    )
  }

  const config = {
    createFields: createFieldsConfig,

    updateFields: updateFieldsConfig,

    filters: {
      categories,

      levels,

      publicationStatuses:
        query.properties.publicationStatus?.enum ||
        ['draft', 'published', 'archived'],

      sorts:
        query.properties.sort?.enum || [],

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
    'skillOptions.json',
    directory
  )

  await writeFile(
    destination,
    `${JSON.stringify(config, null, 2)}\n`,
    'utf8'
  )

  console.log('-----------------------------------')
  console.log('Skill Configuration Export')
  console.log('-----------------------------------')

  console.log(
    'Create fields:',
    createFieldsConfig.map((field) => field.name)
  )

  console.log(
    'Update fields:',
    updateFieldsConfig.map((field) => field.name)
  )

  console.log('Categories:', categories)

  console.log('Levels:', levels)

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