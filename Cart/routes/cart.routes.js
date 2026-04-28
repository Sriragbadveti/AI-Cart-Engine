const express = require("express");
const router = express.Router();
const { createAuthMiddleWare } = require("../middlewares/auth.middleware");
const {
  additemsController,
  getitemsController,
  deleteitemsController,
  patchitemsController,
} = require("../controllers/cart.controller.js");

router.post("/", createAuthMiddleWare(["user"]), additemsController);
router.get("/", createAuthMiddleWare(["user"]), getitemsController);
router.delete("/", createAuthMiddleWare(["user"]), deleteitemsController);
router.patch("/:productId", createAuthMiddleWare(["user"]), patchitemsController);

module.exports = router;
