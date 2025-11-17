"use client";

import { useState } from "react";
import { Game } from "../../app/lib/scripts/favourites";
import FavouriteTitle from "./title";
import FavouriteGrid from "./grid";

interface Props {
  initialGames: Game[];
  selectedCategories: string[];
  selectedAccessibility: string[];
  userId: number;
}

export default function Client({
  initialGames,
  selectedCategories,
  selectedAccessibility,
  userId,
}: Props) {
  const [games, setGames] = useState<Game[]>(initialGames);

  return (
    <>
      <FavouriteTitle games={games} />
      <FavouriteGrid
        games={games}
        setGames={setGames} // pass the setter for updates
        selectedCategories={selectedCategories}
        selectedAccessibility={selectedAccessibility}
        searchQuery=""
        sortOption="A–Z"
        userId={userId}
      />
    </>
  );
}
