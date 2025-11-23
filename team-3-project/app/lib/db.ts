// lib/db.ts
import mariadb from 'mariadb';

const pool = mariadb.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'comsc',
    database: process.env.DB_NAME || 'project_database',
    connectionLimit: 10,
});

export default pool;