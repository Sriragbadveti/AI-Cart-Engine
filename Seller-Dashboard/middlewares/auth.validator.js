const { body, validationResult } = require("express-validator");

async function validateRegistration(req,res,next) {
    await body("username").notEmpty().withMessage("Username is required").run(req);
    await body("email").isEmail().withMessage("Invalid email format").run(req);
    await body("password").isLength({min:6}).withMessage("Password must be at least 6 characters long").run(req);
    await body("fullname.firstname").notEmpty().withMessage("First name is required").run(req);
    await body("fullname.lastname").notEmpty().withMessage("Last name is required").run(req);
    await body("role").isIn(["user","seller"]).withMessage("Role must be either 'user' or 'seller'").run(req);

    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).json({errors: errors.array()});
    }
    next(); 
}
async function validateLogin(req,res,next) {

    await body("email").isEmail().withMessage("Invalid email format").run(req);
    await body("password").notEmpty().withMessage("Password is required").run(req);

    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).json({errors: errors.array()});
    }
    next();
}





module.exports = {validateRegistration , validateLogin};
