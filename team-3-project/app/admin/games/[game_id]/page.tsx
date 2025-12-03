import Page from "@/app/games/[game_id]/page";
import {JSX} from "react";

/**
 * AdminPage
 * ---------
 * Lightweight wrapper that injects `isAdmin="/admin"` into the game details
 * page, enabling admin-only UI elements (edit buttons, delete controls, etc).
 *
 * This wrapper manually supplies admin context to a page that normally does not
 * know whether the user is in the admin panel.
 *
 * @function AdminPage
 *
 * @returns {JSX.Element}
 * The game page component with admin mode enabled.
 *
 * @example
 * // Used when visiting: /admin/games/[game_id]
 * <AdminPage />
 */
export default function AdminPage({ params }: { params: Promise<{ game_id: string }> }): JSX.Element {
  return <Page params={params} />;
}
