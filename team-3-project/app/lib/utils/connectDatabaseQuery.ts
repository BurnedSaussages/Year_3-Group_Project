/**
 * Utility function to put the right separator between each section of the database query. This code was repeated in
 * each section of constructFilterQuery(), so it was abstracted out into its own function to tidy up the code and make
 * it clearer to understand
 * @param {string} query - the initial SQL query string
 * @param {string} queryParam - the next section of the database query
 * @returns {string} the same query with " WHERE" or " AND" connecting it to the next section
 * @example
 * // returns "SELECT * FROM game_overviews WHERE title LIKE ?"
 * connectDatabaseQuery("SELECT * FROM game_overviews", "title LIKE ?")
 * @example
 * // returns "SELECT * FROM game_overviews WHERE vision_accessible = TRUE AND hearing_accessible = TRUE"
 * connectDatabaseQuery("SELECT * FROM game_overviews WHERE vision_accessible = TRUE", "hearing_accessible = TRUE")
 */
export function connectDatabaseQuery(query: string, queryParam: string): string {
    if (!query.includes("WHERE")) {
        query = query.concat(" WHERE ");
    } else {
        query = query.concat(" AND ");
    }
    return query.concat(queryParam);
}