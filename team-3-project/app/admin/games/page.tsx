import React from "react";
import GamePageContent from "@/components/games/gamePageContent";
import {getGameOverviews} from "@/app/lib/data";
import {GameFilter} from "@/components/games/gameListFilters";

/**
 * Displays all the games in the database for the user, and allows them to filter the games by disability category. The
 * actual content of the page is defined in the GamePageContent component, which handles the client-side rendering and
 * voice controls.
 * @param {Promise} searchParams - the search query and the disability filter(s) taken from the URL
 * @returns fully rendered games page
 * */
export default async function Page({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | undefined }>
}) {
    const x = await searchParams;
    const filters: GameFilter = {
        search: x.query || "",
        disability: x.disability || "",
        genre: x.genre || "",
        platform: x.platform || "",
        sort: x.sort || ""
    };
    const results = await getGameOverviews(filters.search, filters.disability, filters.genre, filters.platform, filters.sort);
    console.log(await searchParams);
    return (
        <main>
            <GamePageContent
                results={results}
                searchFilter={filters.search}
                disabilityFilter={filters.disability}
                genreFilter={filters.genre}
                platformFilter={filters.platform}
                sort={filters.sort}
                isAdmin={"/admin"}/>
        </main>
    );
}