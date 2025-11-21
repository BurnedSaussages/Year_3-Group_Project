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

export async function getGameOverviews(disability?: string) {
    let conn;
    try {
        conn = await pool.getConnection();
        const statement = constructFilterQuery(disability);
        console.log(statement);
        const rows = await conn.query<Array<GameOverview>>(statement);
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

function constructFilterQuery(disabilityFilter?: string): string {
    let query = "SELECT * FROM game_overviews";
    if (disabilityFilter!=null) {
        for (let disability of disabilities) {
            if (disabilityFilter.includes(disability.toLowerCase())) {
                if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
                else { query = query.concat(" AND")}
                query = query.concat(` ${disability}_accessible = TRUE`)
            }
        }
    }
    query = query.concat(" ORDER BY average_rating DESC;");
    return query;
}