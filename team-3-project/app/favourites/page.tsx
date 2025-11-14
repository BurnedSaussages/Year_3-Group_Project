import { getGameDetails, getAllCategories, getAllAccessibilityLevels } from "../lib/scripts/favourites";
import styles from "../../styles/favourites.module.css";
import FavouriteTitle from "../../components/favourites/title";
import FavouriteSearch from "../../components/favourites/search";
import FavouriteCategories from "../../components/favourites/category";
import FavouriteAccessibilities from "../../components/favourites/accessibilities";

export default async function FavouritesPage() {
  const games = await getGameDetails();
  const categories = await getAllCategories();
  const access_type = await getAllAccessibilityLevels();
  

  const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };


  return (
    <div className={styles.container}>
        <main className={styles.main}>
            <FavouriteTitle games={games} />    
            <FavouriteSearch games={games} selectedCategories={categories} selectedAccessibility={access_type}/>
        </main>
        <FavouriteCategories allCategories={categories}/>
        <FavouriteAccessibilities allAccessibilities={access_type}/>
    </div>
  );
}
