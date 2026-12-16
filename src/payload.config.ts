import { postgresAdapter } from '@payloadcms/db-postgres'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { isLoggedIn, isSuperAdmin, isSuperAdminUser } from './access/roles'
import { Locations } from './collections/Locations'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Categories, Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Footer, Header } from './globals/SiteChrome'
import type { Config } from './payload-types'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const secret = process.env.PAYLOAD_SECRET
if (!secret || secret.length < 32) {
  throw new Error('PAYLOAD_SECRET must be set and at least 32 characters (openssl rand -hex 32).')
}

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: '— Water Town CMS' },
  },
  collections: [Pages, Posts, Categories, Media, Locations, Users],
  globals: [Header, Footer],
  editor: lexicalEditor(),
  secret,
  // Only our own site may call the API with cookies.
  cors: [serverURL],
  csrf: [serverURL],
  // The GraphQL playground is not needed in production.
  graphQL: { disablePlaygroundInProduction: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Schema changes go through reviewed migrations, never auto-push in production.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  upload: { limits: { fileSize: 50 * 1024 * 1024 } },
  plugins: [
    multiTenantPlugin<Config>({
      tenantsSlug: 'locations',
      tenantSelectorLabel: 'Location',
      collections: { pages: {} },
      tenantField: { name: 'tenant', label: 'Location' },
      tenantsArrayField: { arrayFieldName: 'tenants', arrayTenantFieldName: 'tenant' },
      userHasAccessToAllTenants: (user) => isSuperAdminUser(user),
    }),
    seoPlugin({
      collections: ['pages', 'posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) =>
        doc?.title ? `${doc.title} | Water Town Swim School` : 'Water Town Swim School',
      generateURL: ({ doc }) => `${serverURL}${doc?.path ?? ''}`,
    }),
    redirectsPlugin({
      collections: ['pages', 'posts'],
      overrides: {
        admin: { group: 'Site' },
        access: {
          read: () => true,
          create: isSuperAdmin,
          update: isSuperAdmin,
          delete: isSuperAdmin,
        },
      },
    }),
    formBuilderPlugin({
      fields: { payment: false },
      formOverrides: {
        admin: { group: 'Forms' },
        access: {
          read: () => true,
          create: isSuperAdmin,
          update: isSuperAdmin,
          delete: isSuperAdmin,
        },
      },
      formSubmissionOverrides: {
        admin: { group: 'Forms' },
        // Anyone can submit; only signed-in staff can read submissions (they contain personal data).
        access: { create: () => true, read: isLoggedIn, update: () => false, delete: isSuperAdmin },
      },
    }),
  ],
})
