const express = require("express")
const morgan = require("morgan")
const cors = require("cors")

//middlewares 

function config (app) {
    app.set("trust proxy", 1);

    app.use (
        cors({
            origin: [process.env.ORIGIN]
        }

        )
    )

    app.use(morgan("dev"))
    app.use(express.json())
    app.use(express.urlencoded({extended:false}))
}

module.exports = config