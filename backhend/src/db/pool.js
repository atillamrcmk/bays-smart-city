// Creates a shared PostgreSQL pool to be used by services.
const { Pool } = require("pg");
const env = require("../config/env");

const sslConfig = env.db.ssl ? { rejectUnauthorized: false } : false;

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  ssl: sslConfig,
});

module.exports = pool;
