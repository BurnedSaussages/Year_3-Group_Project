/**
 * @module app/favourites/page
 * @name FavouritesPage
 * @description
 * Server component that fetches all required data for the user's favourites page
 * and renders the `FavouritesClient` component.
 * Handles fetching games, categories, tags, favourites, and defining accessibility options.
 */

import { cookies } from "next/headers";
import { verifyToken } from "../lib/auth";
import "../lib/data";
import { getCategories, getGameOverviews, getTags, getFavourites } from "../lib/data";
import FavouritesClient from "./client";

/**
 * Forces Next.js to render this page dynamically on each request.
 */
export const dynamic = "force-dynamic";

/**
 * FavouritesPage server component.
 *
 * Fetches all necessary data for the favourites page:
 * - Game overviews
 * - Categories
 * - Tags
 * - User favourites
 * - Accessibility options
 *
 * Filters the games list to include only those saved as favourites by the user,
 * then passes all data to the `FavouritesClient` component for rendering.
 *
 * @async
 * @returns {Promise<JSX.Element>} The favourites page with client-side interactive filters
 *
 * @example
 * ```tsx
 * export default async function FavouritesPage() {
 *   const userId = 1;
 *   const games = await getGameOverviews();
 *   const favourites = await getFavourites(userId);
 *   const favouriteGames = games.filter(game => favourites.includes(game.game_id));
 *   
 *   return (
 *     <FavouritesClient
 *       games={favouriteGames}
 *       categories={await getCategories()}
 *       accessibilities={[
 *         { accessibility_id: 1, name: "Visual Impairment" },
 *         { accessibility_id: 2, name: "Hearing Impairment" },
 *         { accessibility_id: 3, name: "Mobility Impairment" },
 *         { accessibility_id: 4, name: "Cognitive Impairment" },
 *         { accessibility_id: 5, name: "Speech Impairment" },
 *       ]}
 *       tags={await getTags()}
 *       userId={userId}
 *     />
 *   );
 * }
 * ```
 */
export default async function FavouritesPage() {
  const cookieStore = await(cookies());
  const token = cookieStore.get("token")?.value;
  let userId = 100; 
  if(token) {
    const payload = verifyToken(token);
    userId = payload.userId;
  }
  // Fetch all data required for favourites page
  const games = await getGameOverviews();
  const categories = await getCategories();
  const tags = await getTags();
  const favourites = await getFavourites(userId);

  // Filter games to include only the user's favourites
  const favouriteGames = games.filter((game) => favourites.includes(game.game_id));

  // Define accessibility options
  const accessibilities = [
    { accessibility_id: 1, name: "Visual Impairment" },
    { accessibility_id: 2, name: "Hearing Impairment" },
    { accessibility_id: 3, name: "Mobility Impairment" },
    { accessibility_id: 4, name: "Cognitive Impairment" },
    { accessibility_id: 5, name: "Speech Impairment" },
  ];

  // Render client component
  return (
    <FavouritesClient
      games={favouriteGames}
      categories={categories}
      accessibilities={accessibilities}
      tags={tags}
      userId={userId}
    />
  );
}
