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

export default pool;

// getGameOverviews().then(() => {
//     pool.end();
// });