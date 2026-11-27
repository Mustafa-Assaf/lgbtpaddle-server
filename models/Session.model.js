const {Schema, model } = require("mongoose")

const sessionSchema = new Schema (
    { 
        club: {
            type: Schema.Types.ObjectId,
            ref: "Club",
            required: true
        }, 

        date:{
            type: Date,
            required: true
        },

        slots:[
            {
                startTime: {
                    type: String, 
                    required: true
                }, 

                endTime: {
                    type: String, 
                    required: true
                }, 

                maxPlayers: {
                    type: Number, 
                    required: true, 
                    min: 1
                }, 

                status: {
                    type: String, 
                    enum: ["open","full","cancelled","completed"]
                }, 
        
            }
        ],

        price: {
            type: Number, 
            required: true, 
            min: 0
        }, 

        createdBy: {
            type: Schema.Types.ObjectId,
            ref:"User",
            required: true
        }
    }, 

    {
        timestamps: true
    }

)

const Session = model("Session", sessionSchema);

module.exports = Session;