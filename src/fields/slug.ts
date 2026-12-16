import type { TextField } from 'payload'

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Turns "Our Curriculum!" into "our-curriculum". */
export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const validateSlug = (value: unknown): true | string => {
  if (typeof value !== 'string' || value.length === 0) return 'Slug is required'
  if (value.length > 120) return 'Slug must be 120 characters or fewer'
  if (!SLUG_PATTERN.test(value)) return 'Use lowercase letters, numbers and single hyphens only'
  return true
}

type SlugOverrides = {
  admin?: TextField['admin']
  unique?: boolean
  validate?: (value: unknown) => true | string
}

/**
 * Slug field that fills itself from another field (default: title) when left empty.
 */
export const slugField = (sourceField = 'title', overrides: SlugOverrides = {}): TextField => ({
  name: 'slug',
  type: 'text',
  required: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'The URL part, e.g. "our-curriculum". Lowercase letters, numbers and hyphens.',
  },
  validate: (value: unknown) => validateSlug(value),
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.length > 0) return slugify(value)
        const source = data?.[sourceField]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
  ...overrides,
})
