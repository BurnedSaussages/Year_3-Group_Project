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

export async function getGameOverviews() {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<GameOverview>>("SELECT UNIQUE * FROM game_overviews");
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