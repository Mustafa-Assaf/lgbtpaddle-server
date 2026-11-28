const { Schema, model} = require ("mongoose")

const commentSchema = new Schema(
    {
        user:{
            type:Schema.Types.ObjectId, 
            ref:"User",
            required: true
        },

        session:{
            type:Schema.Types.ObjectId, 
            ref:"Session",
            required: true
        },

        message: {
            type: String, 
            required: true,
            trim: true, 
            maxlength: 1000
        }
    }, 

    {
        timestamps: true
    }
)

const Comment = model("Comment", commentSchema)

module.exports = Comment