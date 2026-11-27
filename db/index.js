const mongoose = require("mongoose")

async function connectDB () {
    if (mongoose.connection.readyState === 1) {
        return
    }

    try {
        const response = await mongoose.connect(process.env.MONGODB_URI);
        const dbName = response.connections[0].name;
        console.log(`Connected to Mongo! Database name: ${dbName}`)
    } catch (error) {
        console.log("Error connecting to mongo", error)
    }
}

module.exports = connectDB;