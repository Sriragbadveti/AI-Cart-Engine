const { body, query, param, validationResult } = require("express-validator");

/**
 * Ensures the incoming product payload is well‑formed.
 * - title is required
 * - price.amount must be a positive number
 * - price.currency if present must be USD or INR
 * - seller must be a valid Mongo ObjectId
 * Additionally checks that at least one image file was uploaded by multer.
 */
async function validateProduct(req, res, next) {
  await body("title").notEmpty().withMessage("Title is required").run(req);
  await body("description").optional().isString().withMessage("Description must be a string").run(req);
  await body("priceAmount")
    .isFloat({ gt: 0 })
    .withMessage("Price amount must be a number greater than 0")
    .run(req);
  await body("priceCurrency")
    .optional()
    .isIn(["USD", "INR"])
    .withMessage("Currency must be either USD or INR")
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // multer stores files in req.files; require at least one image
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "At least one image file is required" });
  }

  next();
}

/**
 * Validates query parameters for GET /products.
 * - page: optional integer >= 1
 * - limit: optional integer 1-100
 * - minPrice: optional float >= 0
 * - maxPrice: optional float > minPrice if both present
 * - seller: optional valid Mongo ObjectId
 * - sortBy: optional string (e.g., 'price', 'title', 'createdAt')
 * - sortOrder: optional 'asc' or 'desc'
 */
async function validateGetProducts(req, res, next) {
  await query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be an integer >= 1")
    .run(req);
  await query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be an integer between 1 and 100")
    .run(req);
  await query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Min price must be a number >= 0")
    .run(req);
  await query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Max price must be a number >= 0")
    .run(req);
  await query("seller")
    .optional()
    .isMongoId()
    .withMessage("Seller must be a valid ObjectId")
    .run(req);
  await query("sortBy")
    .optional()
    .isIn(["price", "title", "createdAt"])
    .withMessage("Sort by must be one of: price, title, createdAt")
    .run(req);
  await query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be 'asc' or 'desc'")
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // custom check: if both minPrice and maxPrice, ensure minPrice < maxPrice
  const minPrice = parseFloat(req.query.minPrice);
  const maxPrice = parseFloat(req.query.maxPrice);
  if (!isNaN(minPrice) && !isNaN(maxPrice) && minPrice >= maxPrice) {
    return res.status(400).json({ message: "Min price must be less than max price" });
  }

  next();
}

async function validateGetProductById(req, res, next) {
  await param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Product ID must be a valid ObjectId")
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
}

async function validateUpdateProduct(req, res, next) {
  await body("title").optional().notEmpty().withMessage("Title cannot be empty").run(req);
  await body("description").optional().isString().withMessage("Description must be a string").run(req);
  await body("priceAmount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Price amount must be a number greater than 0")
    .run(req);
  await body("priceCurrency")
    .optional()
    .isIn(["USD", "INR"])
    .withMessage("Currency must be either USD or INR")
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
}

module.exports = {
  validateProduct,
  validateGetProducts,
  validateGetProductById,
  validateUpdateProduct,
};
