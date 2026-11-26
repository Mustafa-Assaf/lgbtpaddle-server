const express = require("express");

const router = express.Router();

const authRouter = require("./auth.routes");
const clubRouter = require("./club.routes");
const sessionRouter = require("./session.routes");
const bookingRouter = require("./booking.routes");
const commentRouter = require("./comment.routes");
const matchResultRouter = require("./matchResult.routes");
const leaderboardRouter = require("./leaderboard.routes");

router.use("/auth", authRouter);
router.use("/clubs", clubRouter);
router.use ("/sessions", sessionRouter);
router.use("/bookings", bookingRouter);
router.use("/comments", commentRouter);
router.use("/match-results", matchResultRouter);
router.use("/leaderboard", leaderboardRouter);

module.exports = router;