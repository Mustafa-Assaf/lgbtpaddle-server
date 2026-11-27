
const express = require("express");
const app = express();

const config = require("./config");
config(app);

const connectDB = require("./db");

// Database connection middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Test route
app.get("/", (req, res) => {
  res.json("All good in here");
});

// Application routes
const indexRouter = require("./routes/index.routes");
app.use("/api", indexRouter);

// Error handling
const handleErrors = require("./errors");
handleErrors(app);

module.exports = app;
