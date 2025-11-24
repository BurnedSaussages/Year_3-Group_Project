// app/lib/db.ts   ← KEEP USING MARIADB, JUST FIX THE POOL
import mariadb from 'mariadb/promise';   // ← this is the correct import for the promise-based MariaDB driver
// Using 'mariadb/promise' ensures we get the async/await friendly version of the client
// Do NOT use 'mariadb' alone or 'mariadb/callback' — those give callback-style connections

const pool = mariadb.createPool({
    // Database server hostname or IP address
    // Falls back to 'localhost' if the environment variable is not set (useful for local development)
    host: process.env.DB_HOST || 'localhost',

    // Default MariaDB/MySQL port
    // Explicitly declared for clarity and to avoid any default-port guessing issues
    port: 3306,

    // Database username
    // In production this should ALWAYS be set via environment variable, never hardcoded
    // 'root' is kept as a convenient default only for quick local setup
    user: process.env.DB_USER || 'root',

    // Database password
    // Extremely important to keep this in an environment variable in real deployments
    // Hardcoding passwords is a security risk — the fallback here is only for dev convenience
    password: process.env.DB_PASSWORD || 'comsc',

    // Name of the database to connect to
    // Again, production should use an env var; fallback is for local development
    database: process.env.DB_NAME || 'project_database',

    // Maximum number of connections the pool can create at once
    // 10 is a reasonable default for most small-to-medium Next.js applications
    // Increase if you notice connection exhaustion under heavy load
    connectionLimit: 10,

    // --------------------------------------------------------------------
    // These two lines are CRITICAL fixes that resolve common 500 errors:
    // --------------------------------------------------------------------
    // 1. multipleStatements: false
    //    - Disallows executing multiple SQL statements in a single query string
    //    - Prevents dangerous SQL injection vectors when accidentally using string concatenation
    //    - Many frameworks (including Next.js API routes) throw 500 errors if this is true
    //      and an error occurs during multi-statement execution
    multipleStatements: false,

    // 2. namedPlaceholders: true
    //    - Enables support for named parameters like :id, :name, etc.
    //    - Works beautifully with libraries like sql-template-strings or manual object binding
    //    - Makes queries much more readable and safe compared to "?"
    //    - Example: await conn.execute('SELECT * FROM users WHERE id = :id', { id: 5 })
    namedPlaceholders: true,

    // --------------------------------------------------------------------
    // Additional recommended options you can uncomment if needed:
    // --------------------------------------------------------------------
    // // How long (in ms) a connection can stay idle in the pool before being closed
    // idleTimeout: 30000,

    // // Maximum time (ms) to wait for a connection from the pool before throwing an error
    // acquireTimeout: 60000,

    // // Enable connection keep-alive (highly recommended for serverless environments like Vercel)
    // keepAliveInitialDelay: 0,

    // // Enable automatic type casting (converts TINYINT(1) to boolean, etc.)
    // typeCast: true,

    // // Support for big numbers (prevents precision loss on BIGINT columns)
    // supportBigNumbers: true,
    // bigNumberStrings: true,

    // // Timezone handling – useful when dealing with DATE/DATETIME columns
    // timezone: 'Z', // or '+00:00', or 'local'

    // // Enable compression for the wire protocol (saves bandwidth on large result sets)
    // compress: true,
});


// Export the pool as default so it can be imported anywhere in the app
// Usage example:
// import pool from '@/lib/db';
// const conn = await pool.getConnection();
// const rows = await conn.query('SELECT * FROM users WHERE id = :id', { id: 42 });
// conn.release();
export default pool;