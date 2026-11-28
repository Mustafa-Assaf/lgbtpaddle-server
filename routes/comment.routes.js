const express = require("express");
const router = express.Router();

const Comment = require("../models/Comment.model");
const Session = require("../models/Session.model")

const {verifyToken} = require("../middlewares/auth.middlewares")

// get a comment from a session 

router.get("/:sessionId", async(req,res) => {

    const {sessionId} = req.params

    const session = await Session.findById(sessionId);

    if(!session){
        return res.status(404).json({
            message:"Session not found"
        })
    }

    const comments = await Comment.find({session:sessionId})
    .populate("user","name")
    .sort({createdAt: 1})

    res.status(200).json(comments)
})


// creating a comment 

router.post("/", verifyToken, async(req,res) => {

    const { sessionId , message} = req.body

    const userId = req.payload.userId

    const session = await Session.findById(sessionId)

    if(!session){
        return res.status(404).json({
            message:"Session not found"
        })
    }

    const newComment = await Comment.create({
        user: userId,
        session: sessionId, 
        message
    })

    return res.status(201).json({
        message: "Comment created successfully",
        comment: newComment
    })
})

// editing a comment 

router.patch("/:commentId", verifyToken, async(req,res) => {
    
    const{commentId} = req.params;
    const {message} = req.body;
    const userId = req.payload.userId;

    const comment = await Comment.findById(commentId)

    if(!comment) {
        return res.status(404).json({
            message:"Comment not found"
        })
    }

    if (comment.user.toString() !== userId) {
        return res.status(403).json({
            message:"You can only edit your own comments"
        })
    }

    comment.message = message

    await comment.save()

    return res.status(200).json({
        message: "Comment updated successfully",
        comment
    })
})

// deleting a comment

router.delete("/:commentId", verifyToken, async(req,res) => {
    const {commentId} = req.params 
    const userId = req.payload.userId

    const comment = await Comment.findById(commentId)

    if (!comment) {
        return res.status(404).json({
            message: "Comment not found"
        })
    }

    if (comment.user.toString() !== userId) {
        return res.status(403).json({
            message:"You can only delete your own comments"
        })
    }

    await Comment.findByIdAndDelete(commentId)

    return res.status(200).json({
        message:"Comment deleted successfully"
    })


})


module.exports = router;