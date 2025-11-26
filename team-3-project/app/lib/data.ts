// https://mariadb.com/docs/connectors/mariadb-connector-nodejs/getting-started-with-the-node-js-connector

import mariadb from 'mariadb';
import { GameOverview } from './definitions';

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionLimit: 5,
});

export async function getConnection() {
    try {
        return await pool.getConnection();
    } catch (error) {
        console.error('Database connection error:', error);
        throw error;
    }
}

const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];
const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];

export async function getGameOverviews(disability?: string, genre?: string) {
    let conn;
    try {
        conn = await pool.getConnection();
        const statement = constructFilterQuery(disability, genre);
        console.log(statement);
        const rows = await conn.query<Array<GameOverview>>(statement);
        // console.log(rows);
        conn.end();
        return rows;
    } catch (err) {
        throw err;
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

export async function getCategories(): Promise<{ category_id: number; name: string }[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<{ category_id: number; name: string }[]>(
            "SELECT category_id, name FROM categories"
        );
        conn.end();
        return rows;
    } catch (err) {
        if (conn) conn.end();
        throw err;
    }
}

export async function getTags(): Promise<{ tag_id: number; name: string }[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<{ tag_id: number; name: string }[]>(
            "SELECT tag_id, name FROM tags"
        );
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
        `DELETE FROM favourites WHERE user_id = ? AND game_id = ?`,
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

export default pool;

// getGameOverviews().then(() => {
//     pool.end();
// });

function constructFilterQuery(disabilityFilter?: string, genreFilter?: string): string {
    let query = "SELECT * FROM game_overviews";
    if (disabilityFilter!=null) {
        for (let disability of disabilities) {
            if (disabilityFilter.includes(disability.toLowerCase())) {
                if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
                else { query = query.concat(" AND"); }
                query = query.concat(` ${disability}_accessible = TRUE`)
            }
        }
    }
    if (genreFilter!=null && genreFilter!=="any") {
        for (let genre of genres) {
            if (genreFilter.includes(genre)) {
                if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
                else { query = query.concat(" AND"); }
                query = query.concat(` categories LIKE '%${genre}%'`);
            }
        }
    }
    query = query.concat(" ORDER BY average_rating DESC;");
    return query;
}