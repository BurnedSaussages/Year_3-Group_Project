import ManageAdmin from "@/components/admin/manageAdmin";
import { getTags } from "@/app/lib/data";

export default async function TagsPage() {
  const tags = await getTags(); // Only run server-side

  const safeItems = tags.map(t => ({
    ...t,
    date_created: new Date(t.date_created).toISOString().split("T")[0],
  }));

  return <ManageAdmin title="Tags" idKey="tag_id" items={safeItems} type="tags" />;
}