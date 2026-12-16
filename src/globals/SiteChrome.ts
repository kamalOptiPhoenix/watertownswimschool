import type { GlobalConfig } from 'payload'

import { isSuperAdmin } from '@/access/roles'
import { linkGroup } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'

/** Navigation shared by every page. Edited by head office only. */
export const Header: GlobalConfig = {
  slug: 'header',
  admin: { group: 'Site' },
  access: { read: () => true, update: isSuperAdmin },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'navItems',
      type: 'array',
      maxRows: 10,
      fields: [
        linkGroup(),
        {
          name: 'children',
          type: 'array',
          label: 'Dropdown items',
          maxRows: 10,
          fields: [linkGroup()],
        },
      ],
    },
    { name: 'cta', type: 'group', label: 'Header button', fields: [linkGroup()] },
  ],
  hooks: { afterChange: [revalidateGlobal('header')] },
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { group: 'Site' },
  access: { read: () => true, update: isSuperAdmin },
  fields: [
    {
      name: 'columns',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'heading', type: 'text' },
        { name: 'links', type: 'array', fields: [linkGroup()] },
      ],
    },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: ['instagram', 'facebook', 'youtube', 'linkedin', 'x', 'whatsapp'],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'copyright', type: 'text' },
  ],
  hooks: { afterChange: [revalidateGlobal('footer')] },
}
