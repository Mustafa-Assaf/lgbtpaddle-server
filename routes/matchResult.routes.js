
const express = require("express");
const router = express.Router();

const MatchResult = require("../models/MatchResult.model");
const Session = require("../models/Session.model");
const User = require("../models/User.model");

const {
    verifyToken,
    verifyAdmin
} = require("../middlewares/auth.middlewares");

// Validate the players and their result
async function validatePlayers(players) {
    if (!Array.isArray(players) || players.length < 2 || players.length > 4) {
        return "A match must have between 2 and 4 players";
    }

    const playerIds = players.map(player => String(player.user));

    if (new Set(playerIds).size !== playerIds.length) {
        return "A player cannot appear more than once";
    }

    let winners = 0;
    let losers = 0;

    for (const player of players) {
        if (
            !player.user ||
            ![0, 1].includes(player.wins) ||
            ![0, 1].includes(player.losses) ||
            player.wins + player.losses !== 1
        ) {
            return "Each player must have either 1 win or 1 loss";
        }

        if (player.wins === 1) winners++;
        if (player.losses === 1) losers++;
    }

    if (winners === 0 || losers === 0) {
        return "A match must have at least one winner and one loser";
    }

    const existingPlayers = await User.find({
        _id: { $in: playerIds },
        role: "user"
    }).select("_id");

    if (existingPlayers.length !== playerIds.length) {
        return "One or more players could not be found";
    }

    return null;
}

// GET all match results (admin)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const results = await MatchResult.find()
            .populate("session")
            .populate("players.user", "name")
            .populate("uploadedBy", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json(results);
    } catch (error) {
        return res.status(500).json({
            message: "Could not retrieve match results",
            error: error.message
        });
    }
});

// GET a result for a particular session and slot (admin)
router.get("/:sessionId/:slotId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { sessionId, slotId } = req.params;

        const result = await MatchResult.findOne({
            session: sessionId,
            slotId
        }).populate("players.user", "name");

        if (!result) {
            return res.status(404).json({
                message: "Match results not found"
            });
        }

        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            message: "Could not retrieve match result",
            error: error.message
        });
    }
});

// POST a new match result (admin)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { sessionId, slotId, players } = req.body;
        const userId = req.payload.userId;

        if (!sessionId || !slotId) {
            return res.status(400).json({
                message: "Session and slot are required"
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        const slot = session.slots.id(slotId);

        if (!slot) {
            return res.status(404).json({
                message: "Slot not found"
            });
        }

        const validationError = await validatePlayers(players);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const existingResult = await MatchResult.findOne({
            session: sessionId,
            slotId
        });

        if (existingResult) {
            return res.status(409).json({
                message: "Results have already been recorded for this slot"
            });
        }

        const newMatchResult = await MatchResult.create({
            session: sessionId,
            slotId,
            players,
            uploadedBy: userId
        });

        return res.status(201).json({
            message: "Match results uploaded successfully",
            matchResult: newMatchResult
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Results have already been recorded for this slot"
            });
        }

        return res.status(500).json({
            message: "Could not upload match results",
            error: error.message
        });
    }
});

// PATCH an existing result (admin)
router.patch("/:resultId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { resultId } = req.params;
        const { players } = req.body;

        const validationError = await validatePlayers(players);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const updatedResult = await MatchResult.findByIdAndUpdate(
            resultId,
            { players },
            { new: true, runValidators: true }
        ).populate("players.user", "name");

        if (!updatedResult) {
            return res.status(404).json({
                message: "Match results not found"
            });
        }

        return res.status(200).json({
            message: "Match results updated successfully",
            matchResult: updatedResult
        });
    } catch (error) {
        return res.status(500).json({
            message: "Could not update match results",
            error: error.message
        });
    }
});

// DELETE a result (admin)
router.delete("/:resultId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { resultId } = req.params;

        const deletedResult = await MatchResult.findByIdAndDelete(resultId);

        if (!deletedResult) {
            return res.status(404).json({
                message: "Match results not found"
            });
        }

        return res.status(200).json({
            message: "Match results deleted successfully",
            matchResult: deletedResult
        });
    } catch (error) {
        return res.status(500).json({
            message: "Could not delete match results",
            error: error.message
        });
    }
});

module.exports = router;
