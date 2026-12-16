import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn, publishedOrLoggedIn } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateByPath, revalidateByPathOnDelete } from '@/hooks/revalidate'
import { pageBlocks } from '@/blocks'

/**
 * Pages belong to a location (tenant). The national location's pages are served from the root
 * ("/about-us"); other locations' pages under their slug ("/bangalore/about-us").
 * A page with slug "home" is the location's landing page.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'path', '_status', 'updatedAt'],
    group: 'Content',
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
    // The multi-tenant plugin further limits all of these to the user's own locations.
  },
  versions: {
    drafts: { autosave: { interval: 1000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'path',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Set automatically from location + slug.',
      },
    },
    { name: 'layout', type: 'blocks', blocks: pageBlocks },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        const tenantId = data.tenant ?? originalDoc?.tenant
        const slug = data.slug ?? originalDoc?.slug
        if (!tenantId || !slug) return data
        const id = typeof tenantId === 'object' ? tenantId.id : tenantId
        const location = await req.payload.findByID({
          collection: 'locations',
          id,
          depth: 0,
          req,
          overrideAccess: true,
        })
        if (location.isNational) {
          // A root page must not shadow a location, e.g. a page "/bangalore" on the national site.
          const clash = await req.payload.count({
            collection: 'locations',
            where: { slug: { equals: slug }, isNational: { not_equals: true } },
            req,
            overrideAccess: true,
          })
          if (clash.totalDocs > 0)
            throw new APIError(`"${slug}" is already used by a location. Choose another slug.`, 400)
        }
        const prefix = location.isNational ? '' : `/${location.slug}`
        data.path = slug === 'home' ? prefix || '/' : `${prefix}/${slug}`
        return data
      },
    ],
    afterChange: [revalidateByPath],
    afterDelete: [revalidateByPathOnDelete],
  },
}
