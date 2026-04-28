const { tools } = require("@langchain/core/tools");
const { z } = require("zod");
const axios = require("axios");

const searchProduct = tools.createTool({
  name: "search_product",
  description:
    "Search for a product in the e-commerce store. Input should be a string representing the product name or keywords.",
  inputSchema: z.string(),
  func: async (query, token) => {
    try {
      const response = await axios.get(
        `https://localhost:4003/api/products/?q=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Error searching for product:", error);
      return "An error occurred while searching for the product.";
    }
  },
});

const addToCart = tools.createTool({
  name: "add_to_cart",
  description:
    "Add a product to the shopping cart. Input should be an object with 'productId' and 'quantity'.",
  inputSchema: z.object({
    productId: z.string(),
    quantity: z.number().int().positive(),
  }),
  func: async ({ productId, quantity }, token) => {
    try {
      const response = await axios.post(
        `https://localhost:4003/api/cart/`,
        { productId, quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Error adding product to cart:", error);
      return "An error occurred while adding the product to the cart.";
    }
  },
});


module.exports = {
  searchProduct,
  addToCart,
};