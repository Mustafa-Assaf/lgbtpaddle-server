const {Schema, model} = require ("mongoose") 

const matchResultsSchema = new Schema (
    {
        session: {
            type: Schema.Types.ObjectId,
            ref:"Session",
            required: true
        }, 

        slotId: {
            type: Schema.Types.ObjectId,
            required: true
        }, 

        players: [
            {
                user: {
                    type: Schema.Types.ObjectId,
                    ref:"User",
                    required: true
                }, 

                wins: {
                    type: Number, 
                    required: true, 
                    min: 0
                }, 

                losses: {
                    type: Number, 
                    required: true, 
                    min: 0
                }
            
            }, 
        ], 

        uploadedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    }, 
    {
        timestamps: true
    }
);

matchResultsSchema.index(
    {session: 1, slotId: 1},
    {unique: true}
)

const MatchResult = model("MatchResult", matchResultsSchema)

module.exports = MatchResult