import ResultsList from "@/components/games/resultsList";
import {getGameOverviews} from "@/app/lib/data";
import styles from "@/styles/games.module.css";
import Link from "next/link";

interface PageProps {
    isAdmin: string;
  }

/**
 * Games Page currently only displays the list of all games, but will eventually allow users to filter and search as well
 * @returns number of games found and the list of games
 * */
export default async function Page({ isAdmin = "" }: PageProps) {
    console.log(`is admin = ${isAdmin}`)
    // gets search results from the database
    // currently just gets all the games, as there isn't any search/filter functionality yet
    const results = await getGameOverviews();
    return (
        <>
            <div className={styles.pageHeader}>
                <h1 className={styles["search-heading"]}>
                    {results.length} results found
                </h1>
                {isAdmin == "/admin" && (
                    <Link href="/admin/games/add" className={styles.addButton}>
                        +
                    </Link>
                )}
            </div>
            <ResultsList results={results} isAdmin={isAdmin} />
        </>
    );
}