/**
 * Utility function to put the right separator between each section of the URL query. This code was repeated in
 * each section of the useEffect, so it was abstracted out into its own function to tidy up the code and make
 * it clearer to understand
 * @param {string} query - the initial URL query string
 * @param {string} queryParam - the next section of the search query
 * @returns {string} the same query with "?" or "+" connecting it to the next section
 * @example
 * // returns "?sort=rating"
 * addQueryConnector("", "sort=rating")
 * @example
 * // returns "?disability=vision&sort=rating"
 * addQueryConnector("?disability=vision", "sort=rating")
 */
export function connectSearchQuery(query: string, queryParam: string): string {
    if (!query.includes("?")) {
        query = query.concat("?");
    } else {
        query = query.concat("&");
    }
    return query.concat(queryParam);
}