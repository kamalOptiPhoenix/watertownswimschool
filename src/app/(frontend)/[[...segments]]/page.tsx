import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { getPageByPath, getPayloadClient, segmentsToPath } from '@/lib/payload'

type Props = { params: Promise<{ segments?: string[] }> }

// Pre-render every published page at build time; new pages render on first request, then cache.
export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const pages = await payload.find({
    collection: 'pages',
    where: { _status: { equals: 'published' } },
    limit: 1000,
    depth: 0,
    select: { path: true },
    overrideAccess: false,
  })
  return pages.docs
    .filter((p) => typeof p.path === 'string')
    .map((p) => ({ segments: p.path === '/' ? [] : p.path!.split('/').filter(Boolean) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { segments } = await params
  const page = await getPageByPath(segmentsToPath(segments))
  if (!page) return {}
  const image =
    page.meta?.image && typeof page.meta.image === 'object' ? page.meta.image.url : undefined
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || undefined,
    alternates: { canonical: page.path ?? undefined },
    openGraph: {
      title: page.meta?.title || page.title,
      description: page.meta?.description || undefined,
      images: image ? [image] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { segments } = await params
  const page = await getPageByPath(segmentsToPath(segments))
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} />
}
