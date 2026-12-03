const express = require("express");
const router = express.Router();

const Session = require("../models/Session.model")
const Club = require("../models/Club.model")

const { verifyToken, verifyAdmin} = require("../middlewares/auth.middlewares")


// getting all sessions 

router.get("/", async (req,res) => {

    const allSessions = await Session.find();

    res.status(200).json(allSessions);
})

// get a single session 

router.get("/:sessionId", async(req,res) => {
    const {sessionId} = req.params

    const oneSession = await Session.findById(sessionId)

    if(!oneSession) {
        return res.status(404).json({
            message:"Session not found"
        })
    }

    res.status(200).json(oneSession)
})

// creating a new session 

router.post("/", verifyToken, verifyAdmin, async(req,res) => {
    
    const { club, date, price, slots} = req.body

    const existingClub = await Club.findById(club);

    if(!existingClub){
        return res.status(404).json({message:"Club not found"})
    };
    
    const newSession = await Session.create({
        club, 
        date,
        price,
        slots, 
        createdBy: req.payload.userId
    })

    res.status(201).json({
        message:"Session created successfully",
        session: newSession
    })
})

//updating a session

router.patch("/:sessionId", verifyToken, verifyAdmin, async(req,res) => {

    const {sessionId} = req.params;

    const updatedData = req.body;

    const updatedSession = await Session.findByIdAndUpdate(
        sessionId,
        updatedData,
        {new: true, runValidators:true}
    );

    if(!updatedSession){
        return res.status(404).json({message:"Session not found"})

    }

    return res.status(200).json({
        message:"Session updated successfully",
        session:updatedSession
    })
})

router.delete("/:sessionId", verifyToken, verifyAdmin, async (req,res) => {

    const {sessionId} = req.params

    const deletedSession = await Session.findByIdAndDelete(sessionId);

    if(!deletedSession) {
        res.status(404).json({message:"Session not found"})
    }

    return res.status(200).json({
        message:"Session successfully deleted",
        session: deletedSession
    })
})

module.exports = router;