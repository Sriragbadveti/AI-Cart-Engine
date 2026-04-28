const express = require("express");
const router = express.Router();
const { createAuthMiddleWare } = require("../middlewares/auth.middleware.js");
const { createPaymentController , verifyPaymentController } = require("../controllers/payment.controller.js");


router.post("/create-order/:orderId", createAuthMiddleWare, createPaymentController );
router.post("/verify-payment/:paymentId", createAuthMiddleWare, verifyPaymentController); 



module.exports = router;
