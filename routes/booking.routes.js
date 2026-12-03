
const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking.model");
const Session = require("../models/Session.model");

const { verifyToken } = require("../middlewares/auth.middlewares");


// Getting the logged-in user's bookings

router.get("/", verifyToken, async (req, res) => {
    try {
        const userId = req.payload.userId;
        const { sessionId } = req.query;

        const query = {
            user: userId,
            status: "confirmed"
        };

        if (sessionId) {
            query.session = sessionId;
        }

        const bookings = await Booking.find(query);

        return res.status(200).json(bookings);

    } catch (error) {
        console.log("Error getting bookings:", error);

        return res.status(500).json({
            message: "Unable to retrieve bookings"
        });
    }
});


// Making a booking

router.post("/", verifyToken, async (req, res) => {
    try {
        const { sessionId, slotId } = req.body;
        const userId = req.payload.userId;

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found!"
            });
        }

        const slot = session.slots.id(slotId);

        if (!slot) {
            return res.status(404).json({
                message: "Slot not found"
            });
        }

        if (slot.status === "cancelled") {
            return res.status(400).json({
                message: "This slot has been cancelled"
            });
        }

        if (slot.status === "completed") {
            return res.status(400).json({
                message: "This slot has already been completed"
            });
        }

        // Check whether the player already has a booking

        const existingBooking = await Booking.findOne({
            user: userId,
            session: sessionId,
            slotId: slotId
        });

        if (existingBooking && existingBooking.status === "confirmed") {
            return res.status(409).json({
                message: "You have already booked this slot"
            });
        }

        // Count confirmed bookings

        const existingBookings = await Booking.countDocuments({
            session: sessionId,
            slotId: slotId,
            status: "confirmed"
        });

        if (existingBookings >= slot.maxPlayers) {
            return res.status(400).json({
                message: "This slot is full"
            });
        }

        let newBooking;

        // Reactivate a previous cancelled booking

        if (existingBooking) {
            existingBooking.status = "confirmed";
            newBooking = await existingBooking.save();
        } else {
            newBooking = await Booking.create({
                user: userId,
                session: sessionId,
                slotId: slotId
            });
        }

        // Update slot status when capacity is reached

        const updatedBookings = await Booking.countDocuments({
            session: sessionId,
            slotId: slotId,
            status: "confirmed"
        });

        if (updatedBookings >= slot.maxPlayers) {
            slot.status = "full";
            await session.save();
        }

        return res.status(201).json({
            message: "Booking created successfully",
            booking: newBooking
        });

    } catch (error) {
        console.log("Booking error:", error);

        return res.status(500).json({
            message: "Something went wrong while making your booking"
        });
    }
});

module.exports = router;

