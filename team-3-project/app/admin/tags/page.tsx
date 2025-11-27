import ManageAdmin from "@/components/admin/manageAdmin";
import { getTags } from "@/app/lib/data";

/**
 * TagsPage
 * --------
 * Server Component (async).
 *
 * Loads all tags from the database using `getTags()` and normalises the
 * `date_created` field into a YYYY-MM-DD string so it can safely be used in a
 * client component without leaking `Date` objects.
 *
 * @async
 * @function TagsPage
 *
 * @returns {Promise<JSX.Element>}
 * A rendered `<ManageAdmin />` component populated with all tag records.
 *
 * @example
 * // Renders at route: /admin/tags
 * export default async function TagsPage() {
 *   return <ManageAdmin title="Tags" idKey="tag_id" items={safeItems} type="tags" />;
 * }
 */
export default async function TagsPage() {
  const tags = await getTags(); // Server-side only

  const safeItems = tags.map(t => ({
    ...t,
    date_created: new Date(t.date_created).toISOString().split("T")[0],
  }));

  return (
    <main>
      <head>
        <title>Tags</title>
      </head>
      <ManageAdmin title="Tags" idKey="tag_id" items={safeItems} type="tags" />
    </main>
  )
}
