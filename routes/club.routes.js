const express = require("express");
const router = express.Router();

const Club = require("../models/Club.model")

//Getting all the club routes

router.get("/", async(req,res) => {

    console.log("Received all clubs")
    const allClubs = await Club.find();

    res.status(200).json(allClubs);
})

module.exports = router;

// getting a single club 

router.get("/:clubId", async (req,res)=> {

    const {clubId} = req.params

    const oneClub = await Club.findById(clubId);

    if(!oneClub) {
        return res.status(404).json({
            message:"Club not found"
        })
    }

    res.status(200).json(club)
})

// creating a club (this is admin only)

router.post("/", async(req,res)=> {

    const {name, location, address, description, image, numberOfCourts} = req.body

    const newClub = await Club.create({
        name, 
        location,
        address,
        description,
        image,
        numberOfCourts
    })

    console.log("New club created")

    res.status(201).json(newClub)

})

// updating a club 

router.patch("/:clubId", async(req,res)=> {

    const {clubId} = req.params
    
    const updatedClub = await Club.findByIdAndUpdate(
        clubId,
        req.body,
        {new:true, runValidators: true}
    );

    if(!updatedClub) {
        return res.status(404).json({
            message:"Club not found!"
        })
    }

    res.status(200).json(updatedClub)
})

// deleting a club 

router.delete("/:clubId", async(req,res) => {
    const { clubId } = req.params;

    const deletedClub = await Club.findByIdAndDelete(clubId)

    if(!deletedClub) {
        return res.status(404).json({message:"Club not found"}
        )
    }

    res.status(200).json({
        message:"Club deleted successfully",
        deletedClub
    })
})