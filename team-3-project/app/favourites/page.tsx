import { getGameDetails, getAllCategories, getAllAccessibilityLevels } from "../lib/scripts/favourites";
import FavouritesClient from "./client";

export const dynamic = "force-dynamic";

export default async function FavouritesPage() {
  const userId = 1;
  const deleted = 0;
  const games = await getGameDetails(userId);
  const categories = await getAllCategories();
  const access_type = await getAllAccessibilityLevels();

  return (
    <FavouritesClient
      games={games}
      categories={categories}
      access_type={access_type}
      userId={userId}
    />
  );
}
