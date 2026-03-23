// Builds and configures the Express application instance.
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const healthRoutes = require("./routes/healthRoutes");
const complaintsRoutes = require("./routes/complaintsRoutes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.use("/", healthRoutes);
app.use("/api", complaintsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
