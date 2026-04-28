const express = require("express");
const router = express.Router();
const { createAuthMiddleWare } = require("../middlewares/auth.middleware.js");
const { createOrderController, getOrdersByIdController , getOrdersByIdController , cancelOrderController } = require("../controllers/order.controller.js");

router.post("/orders" , createAuthMiddleWare , createOrderController );
router.get("/orders/:id" , createAuthMiddleWare , getOrdersByIdController );
router.get("/orders/me" , createAuthMiddleWare , getOrdersByIdController );
router.post("/orders/:id/cancel" , createAuthMiddleWare , cancelOrderController );


module.exports = router;
