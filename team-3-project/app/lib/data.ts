// https://mariadb.com/docs/connectors/mariadb-connector-nodejs/getting-started-with-the-node-js-connector

import mariadb from 'mariadb';
import { GameOverview } from './definitions';

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionLimit: 5
});

const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

export async function getGameOverviews(disability?: string) {
    let conn;
    const statement = "SELECT * FROM game_overviews"
    let whereStatement = "";
    try {
        conn = await pool.getConnection();
        // this is hacky and i don't like it
        if (disability!=null && disabilities.includes(disability.toLowerCase())) {
            whereStatement = ` WHERE ${disability}_accessible = true`;
        }
        console.log(statement+whereStatement);
        const rows = await conn.query<Array<GameOverview>>(statement+whereStatement);
        // console.log(rows);
        conn.end();
        return rows;
    } catch (err) {
        throw err;
    }
}
// getGameOverviews().then(() => {
//     pool.end();
// });