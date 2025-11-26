// app/admin/manage-admins/page.tsx
import { getUsers } from "@/app/lib/data";
import ManageAdmins from "@/components/admin/addAdmins";

export default async function ManageAdminsPage() {
  const users = await getUsers();

  return <ManageAdmins users={users} />;
}
