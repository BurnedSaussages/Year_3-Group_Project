import React from "react";
import GamePageContent from "@/components/games/gamePageContent";
import {getGameOverviews} from "@/app/lib/data";
import GameListFilters, {GameFilter} from "@/components/games/gameListFilters";
// import styles from "@/styles/games.module.css";
import SearchHeading from "@/components/games/searchHeading";
import ResultsList from "@/components/games/resultsList";

/**
 * Displays all the games in the database for the user, and allows them to filter the games by disability category. The
 * actual content of the page is defined in the GamePageContent component, which handles the client-side rendering and
 * voice controls.
 * @param {Promise} searchParams - the search query and the disability filter(s) taken from the URL
 * @returns fully rendered games page
 * */
// export default async function Page({ searchParams, }: {
//     searchParams: Promise<{ [key: string]: string | string[] | undefined }>
// }) {
//     // gets search results from the database
//     const disability = await searchParams.then(value => value.disability?.toString().toLowerCase());
//     const genre = await searchParams.then(value => value.genre?.toString().toLowerCase());
//     console.log(genre);
//     const results = await getGameOverviews(disability, genre);
//     console.log(await searchParams);
//     return (
//         <GamePageContent results={results} disabilityFilter={disability?.toString()} genreFilter={genre?.toString()}/>
//     );
// }

export default async function Page({ searchParams }: { searchParams: Promise<{ [key: string]: string | undefined }>}) {
    const x = await searchParams;
    const filters: GameFilter = {
        search: x.query || "",
        disability: x.disability || "",
        genre: x.genre || "",
        platform: x.platform || ""
    };
    const results = await getGameOverviews(filters.search, filters.disability, filters.genre, filters.platform);

    return (
        <GamePageContent results={results} searchFilter={filters.search} disabilityFilter={filters.disability} genreFilter={filters.genre} platformFilter={filters.platform} isAdmin={""}/>
    );
}