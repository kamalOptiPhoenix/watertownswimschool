import type { CollectionConfig } from 'payload'

import { ROLES, isSuperAdmin, isSuperAdminField, isSuperAdminUser } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'roles'],
    group: 'Admin',
  },
  auth: {
    // Lock the account for 15 minutes after 5 wrong passwords.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // Sessions expire after 8 hours.
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    // Only head office can create or delete accounts.
    create: isSuperAdmin,
    delete: isSuperAdmin,
    // Users can read and update themselves; head office can manage everyone.
    read: ({ req: { user } }) => {
      if (!user) return false
      if (isSuperAdminUser(user)) return true
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (isSuperAdminUser(user)) return true
      return { id: { equals: user.id } }
    },
    // Any account with a role can open the admin panel; what it sees is limited by role and location.
    admin: ({ req: { user } }) => Boolean(user?.roles?.length),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: ROLES.map((r) => ({ label: r, value: r })),
      saveToJWT: true,
      // Nobody can promote themselves; only head office changes roles.
      access: { create: isSuperAdminField, update: isSuperAdminField },
      admin: { position: 'sidebar' },
    },
  ],
  hooks: {
    beforeChange: [
      // The very first account created becomes head-office super admin.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          req,
          overrideAccess: true,
        })
        if (totalDocs === 0) data.roles = ['super-admin']
        return data
      },
    ],
  },
}
