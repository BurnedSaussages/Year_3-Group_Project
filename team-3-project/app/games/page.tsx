import FilterBox from "@/components/games/filterBox";
import ResultsList from "@/components/games/resultsList";
import SearchTags from "@/components/games/tags/searchTags";
import {getGameOverviews} from "@/app/lib/data";
import styles from "@/styles/games.module.css";
import React from "react";

/**
 * Games Page currently only displays the list of all games, but will eventually allow users to filter and search as well
 * @returns number of games found and the list of games
 * */
export default async function Page({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    // gets search results from the database
    // currently just gets all the games, as there isn't any search/filter functionality yet
    const disability = await searchParams.then(value => value.disability?.toString());
    const results = await getGameOverviews(disability);
    console.log(await searchParams);
    return (
        <>
            <div className={styles["games-page"]}>
                <h1 className={styles["search-heading"]}>{results.length} results found</h1>
                <SearchTags disability={disability}/>
                <FilterBox disabilityFilter={disability!=null ? disability.toString() : undefined}/>
                <ResultsList results={results} />
            </div>
        </>
    );
}