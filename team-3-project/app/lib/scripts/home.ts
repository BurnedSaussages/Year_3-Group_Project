import mariadb from "mariadb";
import dotenv from "dotenv";

dotenv.config();

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
});

export interface Game {
  id: number;
  title: string;
  description: string;
  image: string;
  access_type: string;
}

export async function getGameDetails(): Promise<Game[]> {
  let conn;
  try {
    conn = await pool.getConnection();

    const rows = await conn.query(`
      SELECT game_id, title, description, thumbnail, accessibility_description
      FROM games;
    `);
    const games: Game[] = (rows as any[]).map((g) => ({
        id: g.game_id,
        title: g.title,
        description: g.description,
        image: g.thumbnail,
        access_type: g.accessibility_description,
      }));

    return games as Game[];
  } catch (err) {
    console.error("Error fetching game details:", err);
    throw err;
  } finally {
    if (conn) conn.release();
  }
}
export async function closePool() {
  await pool.end();
}
