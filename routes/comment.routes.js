
const express = require("express");
const router = express.Router();

const Comment = require("../models/Comment.model");
const Session = require("../models/Session.model");

const {
    verifyToken,
    verifyAdmin
} = require("../middlewares/auth.middlewares");

// Get comments from a session

router.get("/:sessionId", async (req, res) => {
    try {
        const { sessionId } = req.params;

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        const comments = await Comment.find({ session: sessionId })
            .populate("user", "name")
            .sort({ createdAt: 1 });

        return res.status(200).json(comments);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to load comments"
        });
    }
});

// Create a comment

router.post("/", verifyToken, async (req, res) => {
    try {
        const { sessionId, message } = req.body;
        const userId = req.payload.userId;

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        const newComment = await Comment.create({
            user: userId,
            session: sessionId,
            message
        });

        await newComment.populate("user", "name");

        return res.status(201).json({
            message: "Comment created successfully",
            comment: newComment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to create comment"
        });
    }
});

// Edit a comment (author only)

router.patch("/:commentId", verifyToken, async (req, res) => {
    try {
        const { commentId } = req.params;
        const { message } = req.body;
        const userId = req.payload.userId;

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (comment.user.toString() !== userId) {
            return res.status(403).json({
                message: "You can only edit your own comments"
            });
        }

        comment.message = message;

        await comment.save();
        await comment.populate("user", "name");

        return res.status(200).json({
            message: "Comment updated successfully",
            comment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to update comment"
        });
    }
});

// Delete a comment (admin only)

router.delete("/:commentId", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        await Comment.findByIdAndDelete(commentId);

        return res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to delete comment"
        });
    }
});

module.exports = router;
