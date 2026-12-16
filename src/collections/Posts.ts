import type { CollectionConfig } from 'payload'

import { isLoggedIn, isSuperAdmin, publishedOrLoggedIn } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateByPath, revalidateByPathOnDelete } from '@/hooks/revalidate'

/**
 * National blog. URLs keep the current Wix pattern (/post/<slug>) so existing
 * Google rankings and shared links keep working without redirects.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status'],
    group: 'Content',
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isSuperAdmin,
  },
  versions: {
    drafts: { autosave: { interval: 1000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'path',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'author', type: 'text', admin: { position: 'sidebar' } },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'excerpt', type: 'textarea', maxLength: 300 },
    { name: 'content', type: 'richText', required: true },
    { name: 'readingTimeMinutes', type: 'number', admin: { position: 'sidebar', readOnly: true } },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const slug = data.slug ?? originalDoc?.slug
        if (slug) data.path = `/post/${slug}`
        if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt)
          data.publishedAt = new Date().toISOString()
        const words =
          JSON.stringify(data.content ?? '')
            .match(/"text":"([^"]*)"/g)
            ?.join(' ')
            .split(/\s+/).length ?? 0
        data.readingTimeMinutes = Math.max(1, Math.round(words / 220))
        return data
      },
    ],
    afterChange: [revalidateByPath],
    afterDelete: [revalidateByPathOnDelete],
  },
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isSuperAdmin },
  fields: [{ name: 'title', type: 'text', required: true }, slugField()],
}
