import ManageAdmin from "@/components/admin/manageAdmin";
import { getCategories } from "@/app/lib/data";

export default async function CategoriesPage() {
  const tags = await getCategories(); // Only run server-side

  const safeItems = tags.map(t => ({
    ...t,
    date_created: new Date(t.date_created).toISOString().split("T")[0],
  }));

  return <ManageAdmin title="Categories" idKey="category_id" items={safeItems} type="categories" />;
}