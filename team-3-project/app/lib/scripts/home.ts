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
  cognitive_accessible: boolean;
  hearing_accessible: boolean;
  motor_accessible: boolean;
  speech_accessible: boolean;
  vision_accessible: boolean;
}

export async function getGameDetails(): Promise<Game[]> {
  let conn;
  try {
    conn = await pool.getConnection();

    const rows = await conn.query(`
      SELECT
        game_id,
        title,
        description,
        thumbnail,
        cognitive_accessible,
        hearing_accessible,
        motor_accessible,
        speech_accessible,
        vision_accessible
      FROM games;
    `);
    const games: Game[] = (rows as any[]).map((g) => ({
      id: g.game_id,
      title: g.title,
      description: g.description,
      image: g.thumbnail,
      cognitive_accessible: g.cognitive_accessible,
      hearing_accessible: g.hearing_accessible,
      motor_accessible: g.motor_accessible,
      speech_accessible: g.speech_accessible,
      vision_accessible: g.vision_accessible,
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
