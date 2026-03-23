// Starts the HTTP server and checks database connectivity at startup.
const app = require("./app");
const env = require("./config/env");
const pool = require("./db/pool");

async function startServer() {
  try {
    await pool.query("SELECT 1;");

    app.listen(env.port, () => {
      console.info(`BAYS API running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
