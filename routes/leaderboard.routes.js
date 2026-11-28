const express = require("express");
const router = express.Router();

const MatchResult = require("../models/MatchResult.model")

router.get("/", async(req,res) => {

    const leaderboard = await MatchResult.aggregate([])
})

module.exports = router;