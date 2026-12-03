
const express = require("express");
const router = express.Router();

const User = require("../models/User.model");
const ChampionshipStanding = require("../models/ChampionshipStanding.model");

const {
    verifyToken,
    verifyAdmin
} = require("../middlewares/auth.middlewares");


// Get championship standings

router.get("/", async (req, res) => {
    try {
        const users = await User.find({ role: "user" })
            .select("name email")
            .sort({ name: 1 });

        const standings = await ChampionshipStanding.find();

        const leaderboard = users.map((user) => {
            const standing = standings.find((item) => {
                return item.user.toString() === user._id.toString();
            });

            const wins = standing?.wins || 0;
            const losses = standing?.losses || 0;
            const totalGames = wins + losses;

            const winPercentage = totalGames > 0
                ? (wins / totalGames) * 100
                : 0;

            return {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email
                },
                totalWins: wins,
                totalLosses: losses,
                totalGames,
                winPercentage: Number(winPercentage.toFixed(1))
            };
        });

        // Sort by wins, then win percentage, then losses

        leaderboard.sort((a, b) => {
            if (b.totalWins !== a.totalWins) {
                return b.totalWins - a.totalWins;
            }

            if (b.winPercentage !== a.winPercentage) {
                return b.winPercentage - a.winPercentage;
            }

            if (a.totalLosses !== b.totalLosses) {
                return a.totalLosses - b.totalLosses;
            }

            return a.user.name.localeCompare(b.user.name);
        });

        // Assign ranking positions

        leaderboard.forEach((player, index) => {
            player.rank = index + 1;
        });

        return res.status(200).json(leaderboard);

    } catch (error) {
        console.log("Leaderboard error:", error);

        return res.status(500).json({
            message: "Unable to retrieve championship standings"
        });
    }
});


// Admin updates a player's championship statistics

router.put("/:userId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const { wins, losses } = req.body;

        if (
            !Number.isInteger(wins) ||
            !Number.isInteger(losses) ||
            wins < 0 ||
            losses < 0
        ) {
            return res.status(400).json({
                message: "Wins and losses must be whole numbers greater than or equal to zero"
            });
        }

        const user = await User.findOne({
            _id: userId,
            role: "user"
        });

        if (!user) {
            return res.status(404).json({
                message: "Player not found"
            });
        }

        const standing = await ChampionshipStanding.findOneAndUpdate(
            { user: userId },
            {
                user: userId,
                wins,
                losses
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        const totalGames = standing.wins + standing.losses;

        const winPercentage = totalGames > 0
            ? Number(((standing.wins / totalGames) * 100).toFixed(1))
            : 0;

        return res.status(200).json({
            message: "Championship standing updated successfully",
            standing: {
                user: {
                    _id: user._id,
                    name: user.name
                },
                totalWins: standing.wins,
                totalLosses: standing.losses,
                totalGames,
                winPercentage
            }
        });

    } catch (error) {
        console.log("Update championship error:", error);

        return res.status(500).json({
            message: "Unable to update championship standing"
        });
    }
});

module.exports = router;
