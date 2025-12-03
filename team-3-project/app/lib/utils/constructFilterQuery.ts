import {connectDatabaseQuery} from "@/app/lib/utils/connectDatabaseQuery";

// filter types used to get the results for the games page
// no need for a platforms list, since there's only two, it's easier to just handle that in constructFilterQuery()
const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];
const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];
// used to match the sort from the URL to something that the database understands
type SortType = {name: string, value: string}
const sorts: SortType[] = [
    {name: "rating", value: "average_rating DESC"},
    {name: "reviews", value: "review_count DESC"},
    {name: "recent", value: "date_added DESC"},
    {name: "a-z", value: "title ASC"},
    {name: "z-a", value: "title DESC"}
];

/**
 * Creates a single string used to query the database, based on which filters (if any) are applied
 * @param {string?} searchFilter - game title to match
 * @param {string?} disabilityFilter - disability category/categories to match
 * @param {string?} genreFilter - genre category to match
 * @param {string?} platformFilter - platform category to match
 * @param {string?} sortFilter - order to sort the results (defaults to Highly Rated)
 * @returns {string} SQL statement to get all the matching gameOverviews
 * @example
 * // returns "SELECT * FROM game_overviews ORDER BY average_rating DESC;"
 * constructFilterQuery("", "", "", "", "")
 * @example
 * // returns "SELECT * FROM game_overviews WHERE title LIKE ? AND categories LIKE %racing% ORDER BY
 * // average_rating DESC;"
 * constructFilterQuery("speed", "", "racing", "", "rating")
 * @example
 * // returns "SELECT * FROM game_overviews WHERE hearing_accessible = TRUE AND motor_accessible = TRUE
 * // AND apple_available = TRUE ORDER BY review_count DESC;"
 * constructFilterQuery("", "hearing+motor", "", "ios", "reviews")
 */
export function constructFilterQuery(
    searchFilter?: string, disabilityFilter?: string, genreFilter?: string, platformFilter?: string, sortFilter?: string
): string {
    // if no filters are applied, just get all the games
    let query = "SELECT * FROM game_overviews";

    // must use parameterized queries for the search term because it comes from user input (preventing sql injection)
    if (searchFilter != null && searchFilter != "") {
        query = connectDatabaseQuery(query, `title LIKE ?`);
    }

    // since multiple disabilities can be selected, it checks every one in the list, instead of stopping after the first
    // match (it's safe to concat the string because ${disability} is from the local list of disabilities, not from the
    // user's input)
    if (disabilityFilter != null) {
        for (let disability of disabilities) {
            if (disabilityFilter.toLowerCase().includes(disability.toLowerCase())) {
                query = connectDatabaseQuery(query, `${disability}_accessible = TRUE`);
            }
        }
    }

    // checks all the genres (in case we later add functionality to select multiple genre categories)
    if (genreFilter != null && genreFilter !== "any") {
        for (let genre of genres) {
            if (genreFilter.includes(genre)) {
                query = connectDatabaseQuery(query, `categories LIKE '%${genre}%'`);
            }
        }
    }

    // only two platforms at the moment (more could be added in the future)
    if (platformFilter != null) {
        if (platformFilter.toLowerCase() == "ios") {
            query = connectDatabaseQuery(query, "apple_available = TRUE");
        }
        if (platformFilter.toLowerCase() == "android") {
            query = connectDatabaseQuery(query, "google_available = TRUE");
        }
    }

    // sortType.name matches the sort from the URL (which looks more presentable for the user)
    // then sortType.value is what actually gets given to the database
    // a sort must always be applied, so it defaults to "average_rating" if nothing is provided
    if (sortFilter != null && sortFilter != "") {
        for (let sortType of sorts) {
            if (sortFilter.toLowerCase() == sortType.name) {
                query = query.concat(` ORDER BY ${sortType.value}`);
            }
        }
    } else {
        query = query.concat(" ORDER BY average_rating DESC");
    }

    // always end with a semicolon
    query = query.concat(";");
    return query;
}