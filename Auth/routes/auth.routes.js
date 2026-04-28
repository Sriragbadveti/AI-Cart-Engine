const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controllers.js");
const { validateRegistration , validateLogin} = require("../middlewares/auth.validator.js");
const {authMiddleware} = require("../middlewares/auth.middleware.js");

router.post("/register" , validateRegistration ,authController.registerController);
router.post("/login" , validateLogin ,authController.loginController);
router.post("/logout" , authMiddleware , authController.logoutController);
router.get("/user/me" , authMiddleware , authController.getUserController);
router.get("/user/addresses" , authMiddleware , authController.getAddresses);
router.post("/user/addresses" , authMiddleware , authController.postAddresses);
router.delete("/user/addresses/:addressId" , authMiddleware , authController.deleteAddresses);

module.exports = router;