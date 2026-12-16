import config from '@/payload.config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

/**
 * Runs against the database in DATABASE_URL. Creates its own records and removes them.
 */
let payload: Payload
const ctx = { disableRevalidate: true }
const created: { national?: number; city?: number; pages: number[] } = { pages: [] }

describe('Locations and page paths', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    // Use an existing national location if the dev DB has one; otherwise create a test one.
    const existing = await payload.find({
      collection: 'locations',
      where: { isNational: { equals: true } },
      limit: 1,
    })
    const national =
      existing.docs[0] ??
      (await payload.create({
        collection: 'locations',
        data: { name: 'Test National', slug: 'test-national', isNational: true },
        context: ctx,
      }))
    if (!existing.docs[0]) created.national = national.id
    const city = await payload.create({
      collection: 'locations',
      data: { name: 'Test City', slug: 'test-city-int' },
      context: ctx,
    })
    created.city = city.id
  })

  afterAll(async () => {
    for (const id of created.pages) await payload.delete({ collection: 'pages', id, context: ctx })
    if (created.city)
      await payload.delete({ collection: 'locations', id: created.city, context: ctx })
    if (created.national)
      await payload.delete({ collection: 'locations', id: created.national, context: ctx })
  })

  it('serves a location page under the location slug', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: {
        title: 'Programs Int Test',
        slug: 'programs-int-test',
        tenant: created.city,
        _status: 'published',
      },
      context: ctx,
    })
    created.pages.push(page.id)
    expect(page.path).toBe('/test-city-int/programs-int-test')
  })

  it('maps a location "home" page to the location root', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Home', slug: 'home', tenant: created.city, _status: 'published' },
      context: ctx,
    })
    created.pages.push(page.id)
    expect(page.path).toBe('/test-city-int')
  })

  it('blocks a national page from using a location slug', async () => {
    const national = await payload.find({
      collection: 'locations',
      where: { isNational: { equals: true } },
      limit: 1,
    })
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'Clash',
          slug: 'test-city-int',
          tenant: national.docs[0].id,
          _status: 'published',
        },
        context: ctx,
      }),
    ).rejects.toThrow(/already used by a location/)
  })

  it('allows only one national location', async () => {
    await expect(
      payload.create({
        collection: 'locations',
        data: { name: 'Second National', slug: 'second-national', isNational: true },
        context: ctx,
      }),
    ).rejects.toThrow(/already the national site/)
  })

  it('hides unpublished locations from anonymous visitors', async () => {
    const res = await payload.find({
      collection: 'locations',
      where: { id: { equals: created.city } },
      overrideAccess: false,
    })
    expect(res.totalDocs).toBe(0)
  })
})
