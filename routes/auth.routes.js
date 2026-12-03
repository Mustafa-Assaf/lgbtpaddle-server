const express = require("express")
const bcrypt = require ("bcryptjs")
const jwt = require ("jsonwebtoken")

const router = express.Router()

const User = require("../models/User.model")

const {verifyToken} = require ("../middlewares/auth.middlewares")

//SIGNUP

router.post("/signup", async(req,res) => {
    
    const { name, email, password } = req.body; 

    if(!name || !email || !password ) {
        return res.status(400).json ({
            message:"Please provide name, email and password"
        })
    }

    if (!email || !password) {
        return res.status(400).json({message:"Email and password are required"})
    }
    // password format
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{6,20}$/
    if(passwordRegex.test(password) === false) {
        return res.status(400).json({message:"Password not strong enough. Needs minimum six characters, max 20 characters, at least one uppercase, one lowercase and one number"})
    }

    //email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if(emailRegex.test(email) === false) {
        return res.status(400).json({
            message:"Please provide a valid email address"
        })
    }


    //does the user exist? 
    const existingUser = await User.findOne({email});

    if (existingUser) {
        return res.status(409).json({
            message: "An account with this email already exists"
        })
    }


    //password hashing
    const hashedPassword = await bcrypt.hash(password, 12);

    //creating a new user

    const newUser = await User.create({
        name, 
        email, 
        password: hashedPassword
    })

    //user stays logged in

    const token = jwt.sign(
        {
            userId: newUser._id,
            role: newUser.role
        },

        process.env.TOKEN_SECRET, 

        {
            expiresIn: "1d"
        }
    )
    console.log("SIGNUP ROUTE REACHED")
    
    return res.status(201).json({
        message: "Account created successfully",
        token,
        user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
    });
});

                                //LOGIN

router.post("/login", async(req,res) => {
    const {email, password} = req.body; 

    if (!email || !password) {
        return res.status(400).json({
            message: "Please provide email and password"
        });
    }

//normalising email:

const normalisedEmail = email.trim().toLowerCase();

//validate email:

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (emailRegex.test(normalisedEmail) === false) {
    return res.status(400).json({
        message:"Please provide a valid email address"
    });
}

// finding the user 

const foundUser = await User.findOne({
    email:normalisedEmail
})

// does the user exist? 

if (!foundUser) {
    return res.status(401).json({
        message:"Invalid email or password"
    })
}

//compare password with the stored password 

const isPasswordCorrect = await bcrypt.compare(
    password, 
    foundUser.password 
); 

// is the password correct? 

if (isPasswordCorrect === false ) {
    return res.status(401).json({
        message:"Invalid email or password"
    })
}

//Generating Token

const payload = {

    userId: foundUser._id,
    role:foundUser.role,
    email: foundUser.email,
    name: foundUser.name

}
const authToken = jwt.sign(payload,process.env.TOKEN_SECRET,
    {
        expiresIn:"7d"
    }
);

return res.status(200).json({
    message: "Login successful",
    authToken,
    payload
    }
)

})

//VERIFY

router.get("/verify", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.payload.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        return res.status(500).json({
            message: "Error verifying user"
        });
    }
});


module.exports = router;

