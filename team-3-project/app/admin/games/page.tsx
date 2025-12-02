import React from "react";
import GamePageContent from "@/components/games/gamePageContent";
import {getGameOverviews} from "@/app/lib/data";
import {GameFilter} from "@/app/games/page";
import {Metadata} from "next";

export const metadata: Metadata = { title: "Admin Browse Games",};

/**
 * Displays all the games in the database for the user, and allows them to filter the games by disability, genre, and
 * platform, as well as search by game title and sort the results. The actual content of the page is defined in the
 * GamePageContent component, which handles the client-side rendering and voice controls.
 *
 * Identical to the regular games Page(), except isAdmin="/admin"
 * @param {Promise} searchParams - the search query, the disability, genre, and platform filters, and the sort taken
 * from the URL
 * @returns fully rendered games page
 * */
export default async function Page({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | undefined }>
}) {
    // gets the params from the URL
    const params = await searchParams;
    const filters: GameFilter = {
        search: params.query || "",
        disability: params.disability || "",
        genre: params.genre || "",
        platform: params.platform || "",
        sort: params.sort || ""
    };

    // gets the games from the database
    const results = await getGameOverviews(
        filters.search,
        filters.disability,
        filters.genre,
        filters.platform,
        filters.sort
    );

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