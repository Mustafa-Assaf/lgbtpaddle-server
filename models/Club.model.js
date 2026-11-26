const {Schema, model } = require ("mongoose")

const clubSchema = newSchema(
    {
        name:{
            type: String, 
            required: true, 
            trim: true
        },

        location: {
            type: String, 
            required: true
        },

        address: {
            type: String, 
            required: true
        },

        description: {
            type: String, 
            required: false
        },

        image: {
            type: String
        },

        numberOfCourts: {
            type: Number, 
            required: true,
            min: 1
        },

        isActive: {
            type: Boolean, 
            default: true

        }

    }
)

const Club = model("Club", modelSchema)

module.exports = Club