const express = require("express");
const router = express.Router();

const MatchResult = require("../models/MatchResult.model")
const Session = require("../models/Session.model")

const {verifyToken, verifyAdmin} = require("../middlewares/auth.middlewares")

// getting all the results 

router.get("/sessionId/:slotId", verifyToken, verifyAdmin, async(req,res) => {

    const { sessionId, slotId} = req.params;

    const session = await Session.findById(sessionId)

    if(!session){
        return res.status(404).json({
            message:"Session not found"
        })
    }

    const slot = session.slots.id(slotId)

    if(!slot) {
        return res.status(404).json({
            message:"Slot not found"
        })
    }

    const matchResult = await MatchResult.findOne({
        session: sessionId,
        slotId: slotId
    }).populate("players.user", "name")

    if(!matchResult) {
        return res.status(404).json({
            message:"Match results not found"
        })
    }

    return res.status(200).json(matchResult)
})

// admins uploading the total wins and losses for the players 

router.post("/", verifyToken, verifyAdmin, async(req,res) => {

    const {sessionId, slotId, players} = req.body
    const userId = req.payload.userId

    const session = await Session.findById(sessionId);

    if(!session){
       return res.status(404).json({
        message:"Session not found"
       })
    }

    const slot = session.slots.id(slotId)

    if(!slot){
        return res.status(404).json({
            message: "Slot not found"
        })
    }

    const newMatchResult = await MatchResult.create({
        session: sessionId, 
        slotId, 
        players,
        uploadedBy: userId
    })

    return res.status(201).json({
        message:"Match results uploaded successfully",
        matchResult: newMatchResult
    })
})

// correct or update the wins & lossess 

router.patch("/:resultId", verifyToken, verifyAdmin, async(req,res) => {
    const{resultId} = req.params;
    const {players} = req.body; 


    const updatedResult = await MatchResult.findByIdAndUpdate(
        resultId,
        {players},
        {new:true, runValidators:true}
    )
    
    if(!updatedResult){
        return res.status(404).json({
            message: "Match results not found"
        })
    }
    
    return res.status(200).json({
        message:"Match results updated successfully",
        matchResult: updatedResult
    })

})

// deleting a set of results 

router.delete("/:resultId", verifyToken, verifyAdmin, async(req,res) => {

    const {resultId} = req.params

    const deletedResult = await MatchResult.findByIdAndDelete(resultId)

    if(!deletedResult) {
        return res.status(404).json({
            message:"Match results not found"
        })
    }

    return res.status(200).json({
        message:"Match results deleted successfully", 
        matchResult: deletedResult
    })

})

module.exports = router;