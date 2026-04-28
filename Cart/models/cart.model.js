const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    user:{
     type: mongoose.Schema.Types.ObjectId,
     
     required: true,
    },
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
    },

  {
    timestamps: true,
  },
);

module.exports = new mongoose.model("Cart", cartSchema);
