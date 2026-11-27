const express = require("express");
const app = express();

const config = require("./config");
config(app);

const connectDB = require("./db")
app.use(async(req,res, next) => {
    try {
        await connectDB();
        next();
        
    } catch (error) {
        next(error)
    }
});

app.get("/",(req,res) => {
    res.json("All good in here")
});

const indexRouter = require("./routes/index.routes.js");
app.use("/api",indexRouter)

const handleErrors = require("./errors")
handleErrors(app);

module.exports = app;