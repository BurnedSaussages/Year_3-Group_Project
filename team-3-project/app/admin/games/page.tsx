import React from "react";
import GamePageContent from "@/components/games/gamePageContent";
import {getGameOverviews} from "@/app/lib/data";

/**
 * Displays all the games in the database for the user, and allows them to filter the games by disability category. The
 * actual content of the page is defined in the GamePageContent component, which handles the client-side rendering and
 * voice controls.
 * @param {Promise} searchParams - the search query and the disability filter(s) taken from the URL
 * @returns fully rendered games page
 * */
export default async function Page({ searchParams, }: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    // gets search results from the database
    const disability = await searchParams.then(value => value.disability?.toString().toLowerCase());
    const results = await getGameOverviews(disability);
    console.log(await searchParams);
    return (
        <main>
            <head>
            <title>Admin Games</title>
            </head>
            <GamePageContent results={results} disabilityFilter={disability?.toString()} isAdmin={"/admin"}/>
        </main>
    );
}