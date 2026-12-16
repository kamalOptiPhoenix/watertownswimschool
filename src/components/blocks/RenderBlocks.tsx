import { RichText } from '@payloadcms/richtext-lexical/react'

import type { Page } from '@/payload-types'

type LayoutBlock = NonNullable<Page['layout']>[number]

/** Maps each CMS block to its React component. Unknown blocks render nothing. */
export function RenderBlocks({ blocks }: { blocks: Page['layout'] }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block: LayoutBlock, i) => {
        switch (block.blockType) {
          case 'content':
            return (
              <section key={block.id ?? i} className="container prose">
                <RichText data={block.richText} />
              </section>
            )
          default:
            return null
        }
      })}
    </>
  )
}
