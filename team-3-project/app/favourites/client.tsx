"use client";
import { useState } from "react";
import FavouriteTitle from "@/components/favourites/title";
import FavouriteSearch from "@/components/favourites/search";
import FavouriteCategories from "@/components/favourites/category";
import FavouriteAccessibilities from "@/components/favourites/accessibilities";
import styles from "@/styles/favourites.module.css";
import FavouriteTags from "@/components/favourites/tags";

export default function FavouritesClient({ games, categories, accessibilities, tags, userId }: any) {
  const [deleted, setDeleted] = useState(0);

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <FavouriteTitle games={games} deleted={deleted} />
        <FavouriteSearch
          games={games}
          categories={categories}
          accessibility={accessibilities}
          tags={tags}
          userId={userId}
          deleted={deleted}
          setDeleted={setDeleted}
        />
        <FavouriteCategories categories={categories} />
        <FavouriteAccessibilities accessibilities={accessibilities} />
        <FavouriteTags tags={tags} />
      </main>
    </div>
  );
}
