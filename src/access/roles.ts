import type { Access, FieldAccess } from 'payload'

/**
 * Roles
 * - super-admin: Water Town head office. Sees and edits every location.
 * - franchise-admin: runs one or more locations (assigned via the user's `tenants` field).
 * - editor: edits content for their assigned locations, cannot manage users.
 */
export const ROLES = ['super-admin', 'franchise-admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { roles?: Role[] | null } | null | undefined

export const hasRole = (user: MaybeUser, role: Role): boolean =>
  Boolean(user?.roles?.includes(role))

export const isSuperAdminUser = (user: MaybeUser): boolean => hasRole(user, 'super-admin')

export const isSuperAdmin: Access = ({ req: { user } }) => isSuperAdminUser(user)

export const isSuperAdminField: FieldAccess = ({ req: { user } }) => isSuperAdminUser(user)

export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

/** Anyone can read published documents; logged-in users can also read drafts. */
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
