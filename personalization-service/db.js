/*
 * Database Connection File (db.js)
 * for personalization-service
 *
 * This file creates a connection pool to the PostgreSQL database.
 * It uses the 'pg' library and automatically reads connection
 * details from environment variables (PGUSER, PGHOST, PGDATABASE, PGPASSWORD, PGPORT).
 */

const { Pool } = require('pg');

// Create a new connection pool
// The Pool will automatically find and use the environment variables
// we set in the terminal (PGUSER, PGHOST, etc.)
// You do not need to pass any configuration object here.
const pool = new Pool();

// Add a 'connect' event listener to the pool.
// This is a great way to confirm that your service
// has successfully connected to the database when it starts.
pool.on('connect', () => {
    console.log('[Personalization Service] Connected to PostgreSQL');
});

// Add an 'error' event listener to catch idle client errors
pool.on('error', (err, client) => {
    console.error('[Personalization Service] Unexpected error on idle client', err);
    process.exit(-1); // Exit the service if the pool has a major error
});

// We export an object with a 'query' method.
// This allows other files (like index.js) to run queries
// by calling `query('SELECT * ...')`
module.exports = {
    query: (text, params) => pool.query(text, params),
};

