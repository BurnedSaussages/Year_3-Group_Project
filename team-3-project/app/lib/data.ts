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
// export async function asyncFunction() {
//     let conn;
//     try {
//         conn = await pool.getConnection();
//         const rows = await conn.query<GameOverview>("SELECT * FROM game_overviews");
//         console.log(rows); //[ {val: 1}, meta: ... ]
//         // const res = await conn.query("INSERT INTO myTable value (?, ?)", [1, "mariadb"]);
//         // console.log(res); // { affectedRows: 1, insertId: 1, warningStatus: 0 }
//
//     } catch (err) {
//         throw err;
//     } finally {
//         if (conn) conn.end();
//     }
// }
// asyncFunction().then(() => {
//     pool.end();
// });

export async function getGameOverviews() {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<GameOverview>("SELECT UNIQUE * FROM game_overviews");
        console.log(rows);
        conn.end();
        return rows;
    } catch (err) {
        throw err;
    }
}
// getGameOverviews().then(() => {
//     pool.end();
// });