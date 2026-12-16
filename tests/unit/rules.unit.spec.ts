import { describe, expect, it } from 'vitest'

import { hasRole, isSuperAdminUser } from '@/access/roles'
import { slugify, validateSlug } from '@/fields/slug'

describe('slugify', () => {
  it('turns titles into clean URL slugs', () => {
    expect(slugify('Our Curriculum!')).toBe('our-curriculum')
    expect(slugify('  Parent & Baby  ')).toBe('parent-baby')
    expect(slugify('Bengaluru – Whitefield')).toBe('bengaluru-whitefield')
  })
})

describe('validateSlug', () => {
  it('accepts valid slugs', () => {
    expect(validateSlug('about-us')).toBe(true)
    expect(validateSlug('bangalore')).toBe(true)
  })
  it('rejects unsafe or malformed slugs', () => {
    expect(validateSlug('')).not.toBe(true)
    expect(validateSlug('About Us')).not.toBe(true)
    expect(validateSlug('../admin')).not.toBe(true)
    expect(validateSlug('double--hyphen')).not.toBe(true)
    expect(validateSlug(undefined)).not.toBe(true)
  })
})

describe('roles', () => {
  it('only treats super-admins as super-admins', () => {
    expect(isSuperAdminUser({ roles: ['super-admin'] })).toBe(true)
    expect(isSuperAdminUser({ roles: ['franchise-admin'] })).toBe(false)
    expect(isSuperAdminUser({ roles: null })).toBe(false)
    expect(isSuperAdminUser(null)).toBe(false)
    expect(hasRole({ roles: ['editor'] }, 'editor')).toBe(true)
  })
})
