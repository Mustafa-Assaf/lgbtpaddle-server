const {Schema, model} = require("mongoose")

const bookingSchema = new Schema(
    {
        user:{
            type: Schema.Types.ObjectId,
            ref:"User",
            required:true
        }, 

        session:{
            type: Schema.Types.ObjectId,
            ref:"Session",
            required: true
        }, 

        status: {
            type:String,
            enum:["confirmed", "cancelled"],
            default: "confirmed"
        }, 

        slotId: {
            type: Schema.Types.ObjectId,
            required: true
        }
    }, 
    {
        timestamps: true
    }
); 

bookingSchema.index(
    {user:1, session:1, slotId:1},
    {unique: true}
)


const Booking = model("Booking", bookingSchema)

module.exports = Booking