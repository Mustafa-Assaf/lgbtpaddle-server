
const express = require("express");
const router = express.Router();

const Session = require("../models/Session.model");
const Club = require("../models/Club.model");

const { verifyToken, verifyAdmin } = require("../middlewares/auth.middlewares");


// Getting all sessions

router.get("/", async (req, res) => {
    try {
        const allSessions = await Session.find()
            .populate("club")
            .sort({ date: 1 });

        return res.status(200).json(allSessions);

    } catch (error) {
        console.log("Error getting sessions:", error);

        return res.status(500).json({
            message: "Unable to retrieve sessions"
        });
    }
});


// Getting a single session

router.get("/:sessionId", async (req, res) => {
    try {
        const { sessionId } = req.params;

        const oneSession = await Session.findById(sessionId)
            .populate("club");

        if (!oneSession) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        return res.status(200).json(oneSession);

    } catch (error) {
        console.log("Error getting session:", error);

        return res.status(500).json({
            message: "Unable to retrieve session"
        });
    }
});


// Creating a new session

router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { club, date, price, slots } = req.body;

        const existingClub = await Club.findById(club);

        if (!existingClub) {
            return res.status(404).json({
                message: "Club not found"
            });
        }

        const newSession = await Session.create({
            club,
            date,
            price,
            slots,
            createdBy: req.payload.userId
        });

        return res.status(201).json({
            message: "Session created successfully",
            session: newSession
        });

    } catch (error) {
        console.log("Error creating session:", error);

        return res.status(500).json({
            message: "Unable to create session"
        });
    }
});


// Updating a session

router.patch("/:sessionId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const updatedData = req.body;

        const updatedSession = await Session.findByIdAndUpdate(
            sessionId,
            updatedData,
            { new: true, runValidators: true }
        ).populate("club");

        if (!updatedSession) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        return res.status(200).json({
            message: "Session updated successfully",
            session: updatedSession
        });

    } catch (error) {
        console.log("Error updating session:", error);

        return res.status(500).json({
            message: "Unable to update session"
        });
    }
});


// Deleting a session

router.delete("/:sessionId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { sessionId } = req.params;

        const deletedSession = await Session.findByIdAndDelete(sessionId);

        if (!deletedSession) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        return res.status(200).json({
            message: "Session successfully deleted",
            session: deletedSession
        });

    } catch (error) {
        console.log("Error deleting session:", error);

        return res.status(500).json({
            message: "Unable to delete session"
        });
    }
});


module.exports = router;
