"use client";
import { useState } from "react";
import FavouriteTitle from "../../components/favourites/title";
import FavouriteSearch from "../../components/favourites/search";
import FavouriteCategories from "../../components/favourites/category";
import FavouriteAccessibilities from "../../components/favourites/accessibilities";
import styles from "../../styles/favourites.module.css";

export default function FavouritesClient({ games, categories, access_type, userId }: any) {
  const [deleted, setDeleted] = useState(0);

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <FavouriteTitle games={games} deleted={deleted} />
        <FavouriteSearch
          games={games}
          selectedCategories={categories}
          selectedAccessibility={access_type}
          userId={userId}
          deleted={deleted}
          setDeleted={setDeleted}
        />
        <FavouriteCategories allCategories={categories} />
        <FavouriteAccessibilities allAccessibilities={access_type} />
      </main>
    </div>
  );
}
