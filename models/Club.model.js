const {Schema, model } = require ("mongoose")

<<<<<<< HEAD
const clubSchema = new Schema(
=======
const clubSchema = newSchema(
>>>>>>> dca4771381ba141093d36ce009f409f0831cbe44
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

<<<<<<< HEAD
const Club = model("Club", clubSchema)
=======
const Club = model("Club", modelSchema)
>>>>>>> dca4771381ba141093d36ce009f409f0831cbe44

module.exports = Club