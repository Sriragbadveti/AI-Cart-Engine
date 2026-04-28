const express = require("express");
const router = express.Router();
const middlwares = require("../middlewares/auth.middleware.js");
const { upload } = require("../services/imagekit.service");
const productValidator = require("../middlewares/product.validator.js");
const {
  createProduct,
  getProducts,
  getProductsById,
  updateProduct,
  deleteProduct,
  getSellerProducts,
} = require("../controllers/product.controller.js");

router.post(
  "/",
  middlwares.createAuthMiddleWare(["seller"]),
  upload.array("images"),
  productValidator.validateProduct,
  createProduct,
);

router.get("/", productValidator.validateGetProducts, getProducts);

router.get(
  "/:id",
  productValidator.validateGetProductById,
  getProductsById,
);

router.patch(
  "/:id",
  middlwares.createAuthMiddleWare(["seller"]),
  productValidator.validateUpdateProduct,
  updateProduct,
);

router.delete(
  "/:id",
  middlwares.createAuthMiddleWare(["seller"]),
  deleteProduct,
);

router.get(
  "/seller",
  middlwares.createAuthMiddleWare(["seller"]),
  getSellerProducts,
);

module.exports = router;
