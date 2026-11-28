const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking.model");
const Session = require("../models/Session.model");

const {verifyToken} = require("../middlewares/auth.middlewares")


//making a booking 
router.post("/", verifyToken, async (req,res)=>{
    const {sessionId, slotId} = req.body
    const userId = req.payload.userId

    const session = await Session.findById(sessionId)

    if(!session){
        return res.status(404).json({
            message:"Session not found!"
        })
    }

    const slot = session.slots.id(slotId)

    if(!slot) {
        return res.status(404).json({
            message:"Slot not found"
        })
    }

    if(!slot.status === "cancelled"){
        return res.status(400).json({
            message:"This slot has been cancelled"
        })
    }

    const existingBookings = await Booking.countDocuments({
        session:sessionId,
        slotId: slotId,
        status: "confirmed"
    })

    if(existingBookings >= slot.maxPlayers){
        return res.status(400).json({
            message:"This slot is full"
        })
    }

    const existingBooking = await Booking.findOne({
        user: userId,
        session: sessionId,
        slotId: slotId,
        status: "confirmed"
    })

    if (existingBooking) { 
        return res.status(409).json({
            message: "You already have booked this slot"
        })
    }

    const newBooking = await Booking.create({
        user: userId, 
        session: sessionId, 
        slotId: slotId
    })

return res.status(201).json ({
    message: "Booking created successfully",
    booking: newBooking
})
})

module.exports = router;