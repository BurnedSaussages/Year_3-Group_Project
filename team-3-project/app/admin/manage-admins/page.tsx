// app/admin/manage-admins/page.tsx
import { getUsers } from "@/app/lib/data";
import ManageAdmin from "@/components/admin/addAdmins";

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
  return (
    <>
      <meta name="description" content="Manage users and admins in Access Play. Search, filter, promote, demote, and delete users with an intuitive interface and voice command support." />
      <head>
        <title>Manage Admins</title>
      </head> 
      <ManageAdmin users={users} />
    </>
  )
}
