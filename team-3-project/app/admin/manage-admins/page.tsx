// app/admin/manage-admins/page.tsx
import { getUsers } from "@/app/lib/data";
import ManageAdmins from "@/components/admin/addAdmins";

/**
 * ManageAdminsPage
 * ----------------
 * Server Component that loads all users from the database and renders the
 * admin interface responsible for promoting/demoting admins.
 *
 * @async
 * @function ManageAdminsPage
 *
 * @returns {Promise<JSX.Element>}
 * A rendered <ManageAdmins /> component populated with all users.
 *
 * @example
 * // Route: /admin/manage-admins
 * export default async function ManageAdminsPage() {
 *   return <ManageAdmins users={users} />;
 * }
 */
export default async function ManageAdminsPage() {
  const users = await getUsers();
  return <ManageAdmins users={users} />;
}
