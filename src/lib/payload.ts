import 'server-only'

import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

export const getPayloadClient = () => getPayload({ config })

/** Normalises URL segments to a stored page path: [] → "/", ["bangalore","programs"] → "/bangalore/programs". */
export const segmentsToPath = (segments: string[] = []): string =>
  segments.length === 0
    ? '/'
    : `/${segments.map((s) => decodeURIComponent(s).toLowerCase()).join('/')}`

export const getPageByPath = cache(async (path: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pages',
    where: { path: { equals: path } },
    limit: 1,
    depth: 2,
    draft,
    // Public visitors only ever see published pages (enforced by collection access too).
    overrideAccess: false,
  })
  return result.docs[0] ?? null
})

export const getPostBySlug = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: false,
  })
  return result.docs[0] ?? null
})
