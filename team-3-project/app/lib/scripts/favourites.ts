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
  categories: string[];
  tags: string[];
  rating: number;
}

// Get all games favourited by user 1
export async function getGameDetails(): Promise<Game[]> {
  let conn;
  try {
    conn = await pool.getConnection();

    const rows = await conn.query(`
      SELECT 
        g.game_id AS id,
        g.title,
        g.description,
        g.thumbnail AS image,
        COALESCE(g.accessibility_description, 'General') AS access_type,
        IFNULL(avg_ratings.avg_rating, 0) AS rating,
        GROUP_CONCAT(DISTINCT c.name) AS categories,
        GROUP_CONCAT(DISTINCT t.name) AS tags
      FROM games g
      INNER JOIN favourites f ON g.game_id = f.game_id AND f.user_id = 1
      LEFT JOIN game_categories gc ON g.game_id = gc.game_id
      LEFT JOIN categories c ON gc.category_id = c.category_id
      LEFT JOIN game_tags gt ON g.game_id = gt.game_id
      LEFT JOIN tags t ON gt.tag_id = t.tag_id
      LEFT JOIN (
        SELECT game_id, AVG(likes) AS avg_rating
        FROM reviews
        GROUP BY game_id
      ) AS avg_ratings ON g.game_id = avg_ratings.game_id
      GROUP BY g.game_id, g.title, g.description, g.thumbnail, g.accessibility_description, avg_ratings.avg_rating
    `);

    return rows.map((g: any) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      image: g.image,
      access_type: g.access_type,
      categories: g.categories ? g.categories.split(",") : [],
      tags: g.tags ? g.tags.split(",") : [],
      rating: g.rating ? parseFloat(g.rating) : 0,
    }));
  } catch (err) {
    console.error("Error fetching game details:", err);
    throw err;
  } finally {
    if (conn) conn.release();
  }
}

// Get ALL categories (for filter dropdown)
export async function getAllCategories(): Promise<string[]> {
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(`SELECT name FROM categories ORDER BY name ASC`);
    return rows.map((r: any) => r.name);
  } catch (err) {
    console.error("Error fetching categories:", err);
    return [];
  } finally {
    if (conn) conn.release();
  }
}

// Get ALL accessibility levels (for filter dropdown)
export async function getAllAccessibilityLevels(): Promise<string[]> {
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(`
      SELECT DISTINCT COALESCE(accessibility_description, 'General') AS access_type
      FROM games
      ORDER BY access_type ASC
    `);
    return rows.map((r: any) => r.access_type);
  } catch (err) {
    console.error("Error fetching accessibility levels:", err);
    return [];
  } finally {
    if (conn) conn.release();
  }
}

export async function closePool() {
  await pool.end();
}
