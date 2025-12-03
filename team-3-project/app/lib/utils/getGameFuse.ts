import {GameOverview} from "@/app/lib/definitions";
import Fuse from "fuse.js";

/**
 * Utility type to get the game's id from a Fuse.js search
 */
type GameTitleID = { title: string; id: number; }

/**
 * Creates a Fuse instance to find games by title, using the results to create a list of titles and ids, with the
 * custom GameTitleID type defined at the top of the page.
 *
 * The Fuse threshold has to be low otherwise it will stop navigation from working (e.g. "Favourites" becomes
 * "Speed Racer" somehow if the threshold is 0.6 or higher)
 * @param {GameOverview[]} results - the entire list of GameOverviews
 * @returns {Fuse<GameTitleID>} the Fuse instance that goToGameDetails() will use to find the right game id
 */
export function getGameFuse(results: GameOverview[]): Fuse<GameTitleID> {
    let titles: GameTitleID[] = [];
    results.map((game: GameOverview) => titles.push({title: game.title.toLowerCase(), id: game.game_id}));
    return new Fuse<GameTitleID>(titles, {keys: ["title"], threshold: 0.4});
}