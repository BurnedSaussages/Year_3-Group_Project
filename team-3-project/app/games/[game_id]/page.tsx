import React, {JSX} from 'react';
import { notFound } from 'next/navigation';
import GameDetailsContent from '@/components/games/details-page/gameDetailsContent';
import { Metadata } from 'next';

/**
 * Static metadata for the game details page
 * Sets the default page title
 *
 */
export const metadata: Metadata = {
    title: "Game Details Page",
};

/**
 * Game Details Page
 *
 * A Next.js Server Component that fetches game data from the API and renders
 * the game details interface. This component runs on the server and provides
 * SEO-friendly content by rendering on the server before sending to the client.
 *
 * @param {Object} props - Component props
 * @param {Promise<{ game_id: string }>} props.params - Dynamic route parameters containing the game ID
 * @returns {Promise<JSX.Element>} The rendered game details content component
 * @throws {notFound} Triggers Next.js 404 page if the game is not found
 *
 */
export default async function Page({ params }: { params: Promise<{ game_id: string }> }): Promise<JSX.Element> {
    const resolvedParams = await params;
    const game_id = resolvedParams.game_id;

    // Fetch game data from the API endpoint
    // Uses 'no-store' cache option to ensure fresh data on every request
    // https://nextjs.org/docs/app/api-reference/functions/fetch#optionscache
    const response = await fetch(`http://localhost:3000/api/games/${game_id}`, {
        cache: 'no-store'
    });

    if (!response.ok) {
        notFound();
    }
    // Parsed game data from the API response
    const gameData = await response.json();

    // Render the client component with the fetched data
    return <GameDetailsContent gameData={gameData} gameId={game_id} />;
}