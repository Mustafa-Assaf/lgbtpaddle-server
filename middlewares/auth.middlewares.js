const jwt = require("jsonwebtoken");

function verifyToken(req,res,next){ 
    try {

<<<<<<< HEAD
        const authToken = req.headers.authorization.split(" ")[1]
=======
        const authHeader = req.headers.authorization.split(" ")[1]
>>>>>>> dca4771381ba141093d36ce009f409f0831cbe44

        const payload = jwt.verify(authToken, process.env.TOKEN_SECRET)

        req.payload = payload 

        next()
        
    } catch (error) {
        res.status(401).json({message:"Token not valid or doesn't exist"})
    }
}

function verifyAdmin(req,res,next) {

    if(req.payload.role==="admin"){
        next()
    }else {
        res.status(401).json({message:"Route only for admins"})
    }
}

module.exports = {
    verifyToken,
    verifyAdmin
}