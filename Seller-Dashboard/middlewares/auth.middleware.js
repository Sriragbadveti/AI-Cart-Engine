
const userModel = require("../models/user.model.js");
const jwt = require("jsonwebtoken");

async function authMiddleware(req , res , next) {
    // first check if token is available
    const token = req.cookies?.token;
    if(!token){
        return res.status(401).json({message:"Token is not available"});
    }

    try {
        // now verify the token
        const decoded  = jwt.verify(token , process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("_id username email role");
        if(!user){
            return res.status(401).send({message:"User not available"});
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}


module.exports = {authMiddleware};