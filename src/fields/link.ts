import type { Field, GroupField } from 'payload'

/**
 * A link that points either at a CMS page/post or at an external URL.
 */
export const linkGroup = (name = 'link', overrides: Partial<GroupField> = {}): GroupField => ({
  name,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'radio',
          defaultValue: 'internal',
          options: [
            { label: 'Page on this site', value: 'internal' },
            { label: 'Custom URL', value: 'custom' },
          ],
          admin: { layout: 'horizontal' },
        },
        { name: 'newTab', type: 'checkbox', label: 'Open in new tab' },
      ],
    },
    {
      name: 'reference',
      type: 'relationship',
      relationTo: ['pages', 'posts'],
      admin: { condition: (_, sibling) => sibling?.type === 'internal' },
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL',
      admin: { condition: (_, sibling) => sibling?.type === 'custom' },
      required: true,
      validate: (value: unknown, { siblingData }: { siblingData: { type?: string } }) => {
        if (siblingData?.type !== 'custom') return true
        if (typeof value !== 'string' || !value) return 'URL is required'
        // Allow site-relative paths, https, mailto, tel and WhatsApp links. Block javascript: etc.
        return /^(\/|https:\/\/|mailto:|tel:)/.test(value) || 'Use https://, /path, mailto: or tel:'
      },
    },
    { name: 'label', type: 'text', required: true },
  ] as Field[],
  ...overrides,
})
