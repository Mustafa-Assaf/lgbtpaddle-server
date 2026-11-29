
const express = require("express");
const router = express.Router();

const MatchResult = require("../models/MatchResult.model");

// GET LEADERBOARD
router.get("/", async (req, res) => {

    const leaderboard = await MatchResult.aggregate([

        // 1. Separate each player into an individual document
        {
            $unwind: "$players"
        },

        // 2. Group all results belonging to the same player
        {
            $group: {
                _id: "$players.user",

                totalWins: {
                    $sum: "$players.wins"
                },

                totalLosses: {
                    $sum: "$players.losses"
                }
            }
        },

        // 3. Calculate total games and win percentage
        {
            $project: {
                _id: 0,
                user: "$_id",
                totalWins: 1,
                totalLosses: 1,

                totalGames: {
                    $add: ["$totalWins", "$totalLosses"]
                },

                winPercentage: {
                    $multiply: [
                        {
                            $divide: [
                                "$totalWins",
                                { $add: ["$totalWins", "$totalLosses"] }
                            ]
                        },
                        100
                    ]
                }
            }
        },

        // 4. Sort players by total wins, highest first
        {
            $sort: {
                totalWins: -1,
                totalLosses: 1
            }
        }

    ]);

    // 5. Populate player names
    const populatedLeaderboard = await MatchResult.populate(
        leaderboard,
        { path: "user", select: "name" }
    );

    return res.status(200).json(populatedLeaderboard);

});

module.exports = router;
