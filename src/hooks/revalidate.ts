import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Pages are statically generated. These hooks refresh only what changed when an editor
 * publishes, so the site stays fast without full rebuilds.
 * Documents carry a computed `path` field (e.g. "/", "/about-us", "/bangalore/programs").
 * Pass `context: { disableRevalidate: true }` from scripts (e.g. seeding) to skip.
 */
type WithPath = { id: number | string; path?: string | null; _status?: string | null }

export const revalidateByPath: CollectionAfterChangeHook<WithPath> = ({
  doc,
  previousDoc,
  req,
}) => {
  if (req.context.disableRevalidate) return doc
  if (doc.path && doc._status === 'published') revalidatePath(doc.path)
  // Unpublished, or the URL changed: clear the old path as well.
  if (previousDoc?.path && (previousDoc.path !== doc.path || doc._status !== 'published')) {
    revalidatePath(previousDoc.path)
  }
  return doc
}

export const revalidateByPathOnDelete: CollectionAfterDeleteHook<WithPath> = ({ doc, req }) => {
  if (!req.context.disableRevalidate && doc?.path) revalidatePath(doc.path)
  return doc
}

/** Header, footer and site settings are cached under a tag; publishing refreshes every page. */
export const revalidateGlobal =
  (tag: string): GlobalAfterChangeHook =>
  ({ doc, req }) => {
    if (!req.context.disableRevalidate) revalidateTag(tag, 'max')
    return doc
  }
