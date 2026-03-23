// Loads and validates environment variables for the whole app.
const dotenv = require("dotenv");

dotenv.config();

const toBoolean = (value) => String(value).toLowerCase() === "true";

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "bays",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    ssl: toBoolean(process.env.DB_SSL || "false"),
  },
};

module.exports = env;
