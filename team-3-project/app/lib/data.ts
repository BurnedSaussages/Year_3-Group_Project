// initial database connection code copied directly from:
// https://mariadb.com/docs/connectors/mariadb-connector-nodejs/getting-started-with-the-node-js-connector

import mariadb from 'mariadb';
import {
    Categories,
    GameDetails,
    GameOverview,
    GameReports,
    ReplyReports,
    Review,
    ReviewReply,
    ReviewReports,
    Tag,
    User
} from './definitions';

declare global {
  // eslint-disable-next-line no-var
  var __mariadb_pool: mariadb.Pool | undefined;
}

const pool = global.__mariadb_pool || mariadb.createPool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: 10,       // adjust for your server max
  acquireTimeout: 30000,
});

if (process.env.NODE_ENV !== 'production') global.__mariadb_pool = pool;

export async function getConnection() {
    try {
        return await pool.getConnection();
    } catch (error) {
        console.error('Database connection error:', error);
        throw error;
    }
}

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
 * gets a list of GameOverviews from the database that match the criteria provided
 * @param {string?} search
 * @param {string?} disability
 * @param {string?} genre
 * @param {string?} platform
 * @param {string?} sort
 * @returns {Promise<GameOverview[]>} eventually returns the list of GameOverviews
 */
export async function getGameOverviews(
    search?: string, disability?: string, genre?: string, platform?: string, sort?: string
) {
    let conn;
    try {
        conn = await pool.getConnection();
        const statement = constructFilterQuery(search, disability, genre, platform, sort);

        // adds the search term as a parameterized query to prevent SQL injection
        let parameters = [];
        if (search != null && search != "") {
            parameters.push(`%${search}%`);
        }

        const rows = await conn.query<Array<GameOverview>>(statement, parameters);
        conn.end();
        return rows;
    } catch (err) {
        throw err;
    } finally {
        if (conn) conn.release();
    }
}


export async function getUsers() {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<User>>("SELECT UNIQUE * FROM users");
        return rows;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}
    export async function getGameDetails(gameId: number): Promise<GameDetails | null> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<GameDetails[]>("SELECT * FROM games WHERE game_id = ?", [gameId]);
            return rows[0] || null;
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function getGameById(gameId: number): Promise<GameOverview | null> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<GameOverview[]>("SELECT * FROM games WHERE game_id = ?", [gameId]);
            return rows[0] || null;
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function getUserById(userId: number): Promise<User | null> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<User[]>("SELECT * FROM users WHERE user_id = ?", [userId]);
            return rows[0] || null;
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function getFavourites(userId: number): Promise<number[]> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows: { game_id: number }[] = await conn.query(
                "SELECT game_id FROM favourites WHERE user_id = ?",
                [userId]
            );
            conn.end();
            return rows.map((row) => row.game_id);
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function getCategories() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Array<Categories>>("SELECT UNIQUE * FROM categories");
            conn.end();
            return rows;
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function getTags() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Array<Tag>>("SELECT UNIQUE * FROM tags");
            conn.end();
            return rows;
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function getGameReports() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Array<GameReports>>("SELECT UNIQUE * FROM reported_games");
            conn.end();
            return rows;
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function getReviewReports() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Array<ReviewReports>>("SELECT UNIQUE * FROM reported_reviews");
            conn.end();
            return rows;
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function getReplyReports() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Array<ReplyReports>>("SELECT UNIQUE * FROM reported_reply");
            conn.end();
            return rows;
        } catch (err) {
            if (conn) conn.end();
            throw err;
        }
    }

    export async function removeFavourite(userId: number, gameId: number) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query(
                `DELETE
                 FROM favourites
                 WHERE user_id = ?
                   AND game_id = ?`,
                [userId, gameId]
            );
            return true;
        } catch (err) {
            console.error(err);
            return false;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function deleteItem(id: number, type: string) {
        let conn;
        try {
            conn = await pool.getConnection();
            if (type === "categories") {
                await conn.query("DELETE FROM categories WHERE category_id = ?", [id]);
            } else if (type === "tags") {
                await conn.query("DELETE FROM tags WHERE tag_id = ?", [id]);
            }
            return true;
        } catch (err) {
            console.error(err);
            return false;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function updateItem(id: number, name: string, type: string) {
        let conn;
        try {
            conn = await pool.getConnection();
            if (type === "categories") {
                await conn.query("UPDATE categories SET name = ? WHERE category_id = ?", [name, id]);
            } else if (type === "tags") {
                await conn.query("UPDATE tags SET name = ? WHERE tag_id = ?", [name, id]);
            }
            return true;
        } catch (err) {
            console.error(err);
            return false;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function createItem(name: string, type: string) {
        let conn;
        try {
            conn = await pool.getConnection();
            if (type === "categories") {
                const result = await conn.query<{
                    insertId: number
                }>("INSERT INTO categories (name, date_created) VALUES (?, NOW())", [name]);
                return {category_id: result.insertId, name, date_created: new Date().toISOString()};
            } else if (type === "tags") {
                const result = await conn.query<{
                    insertId: number
                }>("INSERT INTO tags (name, date_created) VALUES (?, NOW())", [name]);
                return {tag_id: result.insertId, name, date_created: new Date().toISOString()};
            }
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

  
export async function getReviews(): Promise<Review[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<Review>>("SELECT UNIQUE * FROM reviews");
        return rows;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}

export async function getReviewById(reviewId: number): Promise<Review | null> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<Review>>("SELECT UNIQUE * FROM reviews WHERE review_id = ?", [reviewId]);
        return rows[0] || null;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}

export async function getReviewReplies(): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies");
        return rows;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}

export async function getRepliesByReviewId(reviewId: number): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies where review_id = ?", [reviewId]);
        return rows;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}

export async function getRepliesByReplyId(replyId: number): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies where review_reply_id = ?", [replyId]);
        return rows;
    } catch (err) {
        throw err;
    } finally {
      if (conn) conn.release();
  }
}


    export async function getReviewByIdDB(reviewId: number): Promise<Review | null> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<Review[]>("SELECT * FROM reviews WHERE review_id = ?", [reviewId]);
            return rows[0] || null;
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function getReplyByIdDB(replyId: number): Promise<ReviewReply | null> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query<ReviewReply[]>("SELECT * FROM review_replies WHERE review_reply_id = ?", [replyId]);
            return rows[0] || null;
        } catch (err) {
            console.error(err);
            return null;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function updateReportStatus(
        type: "game" | "review" | "reply",
        id: number,
        status: "DISMISSED" | "REMOVED"
    ) {
        let conn;
        try {
            conn = await pool.getConnection();
            let table: string;
            let idColumn: string;

            switch (type) {
                case "game":
                    table = "reported_games";
                    idColumn = "reported_game_id";
                    break;
                case "review":
                    table = "reported_reviews";
                    idColumn = "reported_review_id";
                    break;
                case "reply":
                    table = "reported_reply";
                    idColumn = "reported_reply_id";
                    break;
            }
            await conn.query(`UPDATE ${table}
                              SET status = ?
                              WHERE ${idColumn} = ?`, [
                status,
                id,
            ]);

            return true;
        } catch (err) {
            console.error(err);
            return false;
        } finally {
            if (conn) conn.release();
        }
    }

    export async function removeItemByType(
        type: "game" | "review" | "reply",
        id: number
    ) {
        let conn;
        try {
            conn = await pool.getConnection();
            switch (type) {
                case "game":
                    await conn.query("DELETE FROM games WHERE game_id = ?", [id]);
                    break;
                case "review":
                    await conn.query("DELETE FROM reviews WHERE review_id = ?", [id]);
                    break;
                case "reply":
                    await conn.query("DELETE FROM review_replies WHERE review_reply_id = ?", [
                        id,
                    ]);
                    break;
            }
            return true;
        } catch (err) {
            console.error(err);
            return false;
        } finally {
            if (conn) conn.release();
        }
    }

    export default pool;

// getGameOverviews().then(() => {
//     pool.end();
// });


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
    function constructFilterQuery(
        searchFilter?: string, disabilityFilter?: string, genreFilter?: string, platformFilter?: string, sortFilter?: string
    ): string {
        // if no filters are applied, just get all the games
        let query = "SELECT * FROM game_overviews";

        // must use parameterized queries for the search term because it comes from user input (preventing sql injection)
        if (searchFilter != null && searchFilter != "") {
            query = addQueryConnector(query);
            query = query.concat(` title LIKE ?`);
        }

        // since multiple disabilities can be selected, it checks every one in the list, instead of stopping after the first
        // match (it's safe to concat the string because ${disability} is from the local list of disabilities, not from the
        // user's input)
        if (disabilityFilter != null) {
            for (let disability of disabilities) {
                if (disabilityFilter.toLowerCase().includes(disability.toLowerCase())) {
                    query = addQueryConnector(query);
                    query = query.concat(` ${disability}_accessible = TRUE`);
                }
            }
        }

        // checks all the genres (in case we later add functionality to select multiple genre categories)
        if (genreFilter != null && genreFilter !== "any") {
            for (let genre of genres) {
                if (genreFilter.includes(genre)) {
                    query = addQueryConnector(query);
                    query = query.concat(` categories LIKE '%${genre}%'`);
                }
            }
        }

        // only two platforms at the moment (more could be added in the future)
        if (platformFilter != null) {
            if (platformFilter.toLowerCase() == "ios") {
                query = addQueryConnector(query);
                query = query.concat(" apple_available = TRUE");
            }
            if (platformFilter.toLowerCase() == "android") {
                query = addQueryConnector(query);
                query = query.concat(" google_available = TRUE");
            }
        }

        // sortType.name matches the sort from the URL (which looks more presentable for the user)
        // then sortType.value is what actually gets given to the database
        // a sort must always be applied, so it defaults to "average_rating" if nothing is provided
        if (sortFilter != null) {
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

    /**
     * Utility function to put the right separator between each section of the database query. This code was repeated in
     * each section of constructFilterQuery(), so it was abstracted out into its own function to tidy up the code and make
     * it clearer to understand
     * @param {string} query - the initial SQL query string
     * @returns {string} the same query with " WHERE" or " AND" appended to it
     * @example
     * // returns "SELECT * FROM game_overviews WHERE"
     * addQueryConnector("SELECT * FROM game_overviews")
     * @example
     * // returns "SELECT * FROM game_overviews WHERE vision_accessible = TRUE AND"
     * addQueryConnector("SELECT * FROM game_overviews WHERE vision_accessible = TRUE")
     */
    function addQueryConnector(query: string): string {
        if (!query.includes("WHERE")) {
            query = query.concat(" WHERE");
        } else {
            query = query.concat(" AND");
        }
        return query;
    }

    /**
     * Get all category IDs for a specific game
     * @param gameId - The ID of the game
     * @returns Array of category IDs
     */
    export async function getGameCategories(gameId: number): Promise<number[]> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows: { category_id: number }[] = await conn.query(
                "SELECT category_id FROM game_categories WHERE game_id = ?",
                [gameId]
            );
            return rows.map((row) => row.category_id);
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    /**
     * Get all tag IDs for a specific game
     * @param gameId - The ID of the game
     * @returns Array of tag IDs
     */
    export async function getGameTags(gameId: number): Promise<number[]> {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows: { tag_id: number }[] = await conn.query(
                "SELECT tag_id FROM game_tags WHERE game_id = ?",
                [gameId]
            );
            return rows.map((row) => row.tag_id);
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }