const productModel = require("../models/product.model.js");
const uploadService = require("../services/imagekit.service.js");
const mongoose = require("mongoose");
const { publishToQueue } = require("../../Order/brokers/broker.js");
async function createProduct(req, res) {
  try {
    const { title, description, priceAmount, priceCurrency } = req.body;

    const seller = req.user.id;
    const price = {
      amount: Number(priceAmount),
      currency: priceCurrency,
    };

    const uploadedFiles = await Promise.all(
      req.files.map((file) => uploadService.uploadToImageKit(file)),
    );

    const images = uploadedFiles.map((f) => ({
      url: f.url,
      thumbnail: f.thumbnailUrl,
      id: f.fileId,
    }));

    const product = await productModel.create({
      title,
      description,
      images,
      price,
      seller,
    });
     
    await publishToQueue("seller-dashboard-product-created", {
      productId: product._id,
      sellerId: product.seller,
      title: product.title,
      description: product.description,
      price: product.price,
      images: product.images
    });
    return res.status(201).json({
      success: true,
      message: "Product has been created successfully",
      data: product
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
}

async function getProducts(req, res) {
  const {
    q,
    minPrice,
    maxPrice,
    page = 1,
    limit = 10,
    seller,
    sortBy,
    sortOrder = "asc",
  } = req.query;

  const filter = {};

  // search by title (case-insensitive)
  if (q) {
    filter.title = { $regex: q, $options: "i" };
  }

  // price range filter
  if (minPrice || maxPrice) {
    filter["price.amount"] = {};
    if (minPrice) filter["price.amount"].$gte = Number(minPrice);
    if (maxPrice) filter["price.amount"].$lte = Number(maxPrice);
  }

  // seller filter
  if (seller) {
    filter.seller = seller;
  }

  // pagination
  const skip = (Number(page) - 1) * Number(limit);

  // sorting
  const sort = {};
  if (sortBy) {
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;
  } else {
    sort.createdAt = -1; // default: newest first
  }

  try {
    const products = await productModel
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const total = await productModel.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function getProductsById(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { title, description, priceAmount, priceCurrency } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (product.seller.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "You are not authorized to update this product" });
    }

    const updates = {};
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (priceAmount || priceCurrency) {
      updates.price = {
        amount: priceAmount ? Number(priceAmount) : product.price.amount,
        currency: priceCurrency || product.price.currency,
      };
    }

    const updatedProduct = await productModel.findByIdAndUpdate(id, updates, {
      new: true,
    });
    return res
      .status(200)
      .json({ success: true, message: "Product updated successfully", data: updatedProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (product.seller.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "You are not authorized to delete this product" });
    }

    await productModel.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: "Product deleted successfully", data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function getSellerProducts(req, res) {
  try {
    const seller = req.user.id;
    const { skip = 0, limit = 20 } = req.query;

    const products = await productModel
      .find({ seller })
      .skip(Number(skip))
      .limit(Number(limit));
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
module.exports = {
  createProduct,
  getProducts,
  getProductsById,
  updateProduct,
  deleteProduct,
  getSellerProducts
};
