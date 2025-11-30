// https://mariadb.com/docs/connectors/mariadb-connector-nodejs/getting-started-with-the-node-js-connector

import mariadb from 'mariadb';
import { Categories, GameOverview, GameReports, ReplyReports, Review, ReviewReply, ReviewReports, Tag, User } from './definitions';

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionLimit: 10,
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
type SortType = {name: string, value: string}
const sorts: SortType[] = [
    {name: "rating", value: "average_rating DESC"},
    {name: "reviews", value: "review_count DESC"},
    {name: "recent", value: "date_added DESC"},
    {name: "a-z", value: "title ASC"},
    {name: "z-a", value: "title DESC"}
];

export async function getGameOverviews(search?: string, disability?: string, genre?: string, platform?: string, sort?: string) {
    let conn;
    try {
        conn = await pool.getConnection();
        const statement = constructFilterQuery(search, disability, genre, platform, sort);
        console.log(statement);
        let parameters = [];
        if (search!=null && search!="") { parameters.push(`%${search}%`); }
        const rows = await conn.query<Array<GameOverview>>(statement, parameters);
        // console.log(rows);
        conn.end();
        return rows;
    } catch (err) {
        throw err;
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

export async function getUsers() {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<User>>("SELECT UNIQUE * FROM users");
        conn.end();
        return rows;
    } catch (err) {
        throw err;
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
        const result = await conn.query<{ insertId: number }>("INSERT INTO categories (name, date_created) VALUES (?, NOW())", [name]);
        return { category_id: result.insertId, name, date_created: new Date().toISOString() };
        } else if (type === "tags") {
        const result = await conn.query<{ insertId: number }>("INSERT INTO tags (name, date_created) VALUES (?, NOW())", [name]);
        return { tag_id: result.insertId, name, date_created: new Date().toISOString() };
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
        conn.end();
        return rows;
    } catch (err) {
        if (conn) conn.end();
        throw err;
    }
}

export async function getReviewById(reviewId: number): Promise<Review | null> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<Review>>("SELECT UNIQUE * FROM reviews WHERE review_id = ?", [reviewId]);
        conn.end();
        return rows[0] || null;
    } catch (err) {
        if (conn) conn.end();
        throw err;
    }
}

export async function getReviewReplies(): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies");
        conn.end();
        return rows;
    } catch (err) {
        if (conn) conn.end();
        throw err;
    }
}

export async function getRepliesByReviewId(reviewId: number): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies where review_id = ?", [reviewId]);
        conn.end();
        return rows;
    } catch (err) {
        if (conn) conn.end();
        throw err;
    }
}

export async function getRepliesByReplyId(replyId: number): Promise<ReviewReply[]> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query<Array<ReviewReply>>("SELECT UNIQUE * FROM review_replies where review_reply_id = ?", [replyId]);
        conn.end();
        return rows;
    } catch (err) {
        if (conn) conn.end();
        throw err;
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
      await conn.query(`UPDATE ${table} SET status = ? WHERE ${idColumn} = ?`, [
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

function constructFilterQuery(searchFilter?: string, disabilityFilter?: string, genreFilter?: string, platformFilter?: string, sortFilter?: string): string {
    let query = "SELECT * FROM game_overviews";
    if (searchFilter!=null && searchFilter!="") {
        if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
        else { query = query.concat(" AND"); }
        query = query.concat(` title LIKE ?`);
    }
    if (disabilityFilter!=null) {
        for (let disability of disabilities) {
            if (disabilityFilter.toLowerCase().includes(disability.toLowerCase())) {
                if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
                else { query = query.concat(" AND"); }
                query = query.concat(` ${disability}_accessible = TRUE`);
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
    if (platformFilter!=null) {
        if (platformFilter.toLowerCase()=="ios") {
            if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
            else { query = query.concat(" AND"); }
            query = query.concat(" apple_available = TRUE");
        }
        if (platformFilter.toLowerCase()=="android") {
            if (!query.includes("WHERE")) { query = query.concat(" WHERE"); }
            else { query = query.concat(" AND"); }
            query = query.concat(" google_available = TRUE");
        }
    }
    if (sortFilter!=null) {
        for (let sortType of sorts) {
            if (sortFilter.toLowerCase()==sortType.name) {
                query = query.concat(` ORDER BY ${sortType.value}`);
            }
        }
    } else {
        query = query.concat(" ORDER BY average_rating DESC");
    }
    query = query.concat(";");
    return query;
}