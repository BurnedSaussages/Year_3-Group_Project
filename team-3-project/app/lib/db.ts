// app/lib/db.ts   ← KEEP USING MARIADB, JUST FIX THE POOL
import mariadb from 'mariadb/promise';   // ← this is the correct import

const pool = mariadb.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'comsc',
    database: process.env.DB_NAME || 'project_database',
    connectionLimit: 10,
    // These two lines fix the 500 error:
    multipleStatements: false,
    namedPlaceholders: true,
});

export default pool;