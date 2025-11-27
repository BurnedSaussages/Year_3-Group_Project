import ManageAdmin from "@/components/admin/manageAdmin";
import { getCategories } from "@/app/lib/data";

/**
 * CategoriesPage
 * --------
 * Server Component (async).
 *
 * Loads all categories from the database using `getCategories()` and normalises the
 * `date_created` field into a YYYY-MM-DD string so it can safely be used in a
 * client component without leaking `Date` objects.
 *
 * @async
 * @function CategoriesPage
 *
 * @returns {Promise<JSX.Element>}
 * A rendered `<ManageAdmin />` component populated with all category records.
 *
 * @example
 * // Renders at route: /admin/categories
 * export default async function CategoriesPage() {
 *   return <ManageAdmin title="Categories" idKey="category_id" items={safeItems} type="categories" />;
 * }
 */
export default async function CategoriesPage() {
  const categories = await getCategories(); // Server-side only

  const safeItems = categories.map(t => ({
    ...t,
    date_created: new Date(t.date_created).toISOString().split("T")[0],
  }));

  return (
    <main>
      <head>
        <title>Categories</title>
      </head>
      <ManageAdmin title="Categories" idKey="category_id" items={safeItems} type="categories" />
    </main>
  )
}
