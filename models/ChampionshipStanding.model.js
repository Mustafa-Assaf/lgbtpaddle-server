
const { Schema, model } = require("mongoose");

const championshipStandingSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        wins: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },
        losses: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        }
    },
    { timestamps: true }
);

const ChampionshipStanding = model(
    "ChampionshipStanding",
    championshipStandingSchema
);

module.exports = ChampionshipStanding;
