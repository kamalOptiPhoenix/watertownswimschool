import type { Block } from 'payload'

/**
 * Page-builder blocks. Each block maps 1:1 to a React component in src/components/blocks.
 * The section blocks that match the current Wix design are added in the page-rebuild phase,
 * from the site audit (docs/site-audit.md).
 */
export const ContentBlock: Block = {
  slug: 'content',
  labels: { singular: 'Rich text', plural: 'Rich text' },
  fields: [{ name: 'richText', type: 'richText', required: true }],
}

export const pageBlocks: Block[] = [ContentBlock]
