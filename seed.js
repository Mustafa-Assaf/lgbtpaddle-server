
require("dotenv").config()

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const connectDB = require("./db")

const Club = require("./models/Club.model")
const User = require("./models/User.model")
const Session = require("./models/Session.model")

async function seedDatabase() {
    try {
        await connectDB()

        // Find existing admin account
        const admin = await User.findOne({ role: "admin" })

        if (!admin) {
            throw new Error("No admin account found")
        }

        console.log("Using existing admin:", admin.name)

        // Create clubs
        const clubData = [
            {
                name: "Peakz Padel",
                location: "Amsterdam West",
                address: "Demo address, Amsterdam",
                description: "Indoor padel courts for the PadelGBT community.",
                numberOfCourts: 6
            },
            {
                name: "Plaza Padel",
                location: "Amsterdam Zuid",
                address: "Demo address, Amsterdam",
                description: "Modern indoor padel facilities.",
                numberOfCourts: 5
            },
            {
                name: "Amstel Padel",
                location: "Amsterdam Oost",
                address: "Demo address, Amsterdam",
                description: "A welcoming padel venue.",
                numberOfCourts: 4
            },
            {
                name: "West Padel Club",
                location: "Amsterdam West",
                address: "Demo address, Amsterdam",
                description: "Community-focused padel venue.",
                numberOfCourts: 3
            },
            {
                name: "Noord Padel",
                location: "Amsterdam Noord",
                address: "Demo address, Amsterdam",
                description: "Indoor courts for evening sessions.",
                numberOfCourts: 4
            },
            {
                name: "Riverside Padel",
                location: "Amsterdam",
                address: "Demo address, Amsterdam",
                description: "Weekend padel sessions.",
                numberOfCourts: 3
            }
        ]

        const clubs = []

        for (const clubInfo of clubData) {
            let club = await Club.findOne({
                name: clubInfo.name
            })

            if (!club) {
                club = await Club.create(clubInfo)
                console.log("Created club:", club.name)
            }

            clubs.push(club)
        }

        // Create fictional players
        const playerData = [
            ["Alex Morgan", "alex@padelgbt.demo"],
            ["Daniel Costa", "daniel@padelgbt.demo"],
            ["Luca Moretti", "luca@padelgbt.demo"],
            ["Sam Williams", "sam@padelgbt.demo"],
            ["Oliver James", "oliver@padelgbt.demo"],
            ["Noah Bennett", "noah@padelgbt.demo"],
            ["Max Turner", "max@padelgbt.demo"],
            ["Leo Martin", "leo@padelgbt.demo"],
            ["Jamie Parker", "jamie@padelgbt.demo"],
            ["Rafael Santos", "rafael@padelgbt.demo"],
            ["Chris Taylor", "chris@padelgbt.demo"],
            ["Ben Carter", "ben@padelgbt.demo"],
            ["Marc Vidal", "marc.vidal@padelgbt.demo"],
            ["Samir Haddad", "samir.haddad@padelgbt.demo"],
            ["Pablo Ruiz", "pablo.ruiz@padelgbt.demo"],
            ["Adam Khoury", "adam.khoury@padelgbt.demo"],
            ["Nico Ferrer", "nico.ferrer@padelgbt.demo"],
            ["Tomas Silva", "tomas.silva@padelgbt.demo"],
            ["Karim Nasser", "karim.nasser@padelgbt.demo"],
            ["Hugo Laurent", "hugo.laurent@padelgbt.demo"],
            ["Enzo Moretti", "enzo.moretti@padelgbt.demo"],
            ["Alex Moreno", "alex.moreno@padelgbt.demo"],
            ["Julien Moreau", "julien.moreau@padelgbt.demo"],
            ["Matteo Ricci", "matteo.ricci@padelgbt.demo"]

        ]

        const players = []

        const hashedPassword = await bcrypt.hash("Padel123", 12)

        for (const playerInfo of playerData) {
            let player = await User.findOne({
                email: playerInfo[1]
            })

            if (!player) {
                player = await User.create({
                    name: playerInfo[0],
                    email: playerInfo[1],
                    password: hashedPassword,
                    role: "user"
                })

                console.log("Created player:", player.name)
            }

            players.push(player)
        }

        // Create upcoming sessions
        const sessionData = [
            { club: 0, date: "2026-12-03", price: 12 },
            { club: 1, date: "2026-12-04", price: 14 },
            { club: 2, date: "2026-12-05", price: 10 },
            { club: 3, date: "2026-12-06", price: 13 },
            { club: 4, date: "2026-12-07", price: 12 },
            { club: 5, date: "2026-12-08", price: 15 },
            { club: 0, date: "2026-12-09", price: 12 },
            { club: 1, date: "2026-12-10", price: 14 },
            { club: 2, date: "2026-12-11", price: 10 },
            { club: 4, date: "2026-12-12", price: 12 }
        ]

        for (const item of sessionData) {
            const sessionDate = new Date(item.date + "T12:00:00")

            let session = await Session.findOne({
                club: clubs[item.club]._id,
                date: sessionDate,
                createdBy: admin._id
            })

            if (!session) {
                session = await Session.create({
                    club: clubs[item.club]._id,
                    date: sessionDate,
                    price: item.price,
                    createdBy: admin._id,
                    slots: [
                        {
                            startTime: "18:00",
                            endTime: "19:30",
                            maxPlayers: 4,
                            status: "open"
                        },
                        {
                            startTime: "19:30",
                            endTime: "21:00",
                            maxPlayers: 4,
                            status: "open"
                        }
                    ]
                })

                console.log("Created session:", item.date)
            }
        }

        console.log("\nDemo data created successfully!")
        console.log("Clubs:", clubs.length)
        console.log("Players:", players.length)

    } catch (error) {
        console.log("Seed error:", error)
    } finally {
        await mongoose.disconnect()
        console.log("Database connection closed")
    }
}

seedDatabase()
