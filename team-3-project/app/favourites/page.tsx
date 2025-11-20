  import "../lib/data";
  import { getCategories, getGameOverviews, getTags, getFavourites } from "../lib/data";
  import FavouritesClient from "./client";

  export const dynamic = "force-dynamic";

  export default async function FavouritesPage() {
    const userId = 1;
    const games = await getGameOverviews();
    const categories = await getCategories();
    const tags = await getTags();
    const favourites = await getFavourites(userId);
    const favouriteGames = games.filter(game => favourites.includes(game.game_id));
    const accessibilities = [
      { accessibility_id: 1, name: "Visual Impairment" },
      { accessibility_id: 2, name: "Hearing Impairment" },
      { accessibility_id: 3, name: "Mobility Impairment" },
      { accessibility_id: 4, name: "Cognitive Impairment" },
      { accessibility_id: 5, name: "Speech Impairment" },
    ];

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
