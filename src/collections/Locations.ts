import { APIError, type CollectionConfig } from 'payload'

import { isSuperAdmin } from '@/access/roles'
import { slugField } from '@/fields/slug'

/** URL segments that can never be used as a location slug. */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'post',
  'blog',
  'next',
  '_next',
  'media',
  'sitemap',
  'robots',
]

/**
 * Each franchise location is a "tenant": its pages, and later its classes and bookings,
 * belong to it. Exactly one location is the national site (watertownswim.in/).
 * Other locations live under their slug, e.g. watertownswim.in/bangalore.
 */
export const Locations: CollectionConfig = {
  slug: 'locations',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'city', 'isNational', 'isPublished'],
    group: 'Admin',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { isPublished: { equals: true } }),
    create: isSuperAdmin,
    delete: isSuperAdmin,
    // Update access is narrowed to the user's own locations by the multi-tenant plugin.
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "Water Town Aerocity"' },
    },
    slugField('name', {
      admin: {
        position: 'sidebar',
        description: 'URL path for this location, e.g. "bangalore" → watertownswim.in/bangalore',
      },
      unique: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
          return 'Use lowercase letters, numbers and single hyphens only'
        if (RESERVED_SLUGS.includes(value)) return `"${value}" is reserved`
        return true
      },
    }),
    {
      name: 'isNational',
      type: 'checkbox',
      label: 'This is the national (head office) site',
      admin: {
        position: 'sidebar',
        description: 'Its pages are served from the root, e.g. /about-us.',
      },
      access: { update: ({ req: { user } }) => Boolean(user?.roles?.includes('super-admin')) },
    },
    { name: 'isPublished', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'city', type: 'text' },
            { name: 'venue', type: 'text', admin: { description: 'e.g. "Andaz Delhi, Aerocity"' } },
            { name: 'address', type: 'textarea' },
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text' },
                {
                  name: 'whatsapp',
                  type: 'text',
                  admin: { description: 'Digits with country code, e.g. 919876543210' },
                },
                { name: 'email', type: 'email' },
              ],
            },
            { name: 'mapUrl', type: 'text', label: 'Google Maps link' },
            {
              type: 'row',
              fields: [
                { name: 'latitude', type: 'number' },
                { name: 'longitude', type: 'number' },
              ],
            },
          ],
        },
        {
          label: 'Opening hours',
          fields: [
            {
              name: 'openingHours',
              type: 'array',
              fields: [
                {
                  name: 'days',
                  type: 'text',
                  required: true,
                  admin: { description: 'e.g. "Mon – Fri"' },
                },
                {
                  name: 'hours',
                  type: 'text',
                  required: true,
                  admin: { description: 'e.g. "7:00 am – 8:00 pm"' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      // Only one location can be the national site.
      async ({ data, req, originalDoc }) => {
        if (!data.isNational) return data
        const existing = await req.payload.find({
          collection: 'locations',
          where: {
            isNational: { equals: true },
            ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
          },
          limit: 1,
          depth: 0,
          req,
          overrideAccess: true,
        })
        if (existing.totalDocs > 0)
          throw new APIError('Another location is already the national site.', 400)
        return data
      },
    ],
  },
}
