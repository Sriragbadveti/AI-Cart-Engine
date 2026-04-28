
const Cart = require("../models/cart.model.js");


async function additemsController(req, res) {
  const userId = req.user.id || req.user._id;
  const { products } = req.body;
  try {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({
        user: userId,
        products,
      });
    } else {
      cart.products = products;
    }
    await cart.save();
    res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating cart" });
  }
}

async function getitemsController(req,res){

    const userId = req.user.id || req.user._id;
    try {
        const cart = await Cart.findOne({ user: userId });
        if(!cart){
            return res.status(200).json({
              success: true,
              message:"Cart retrieved successfully",
              data: null
            });
        }
        res.status(200).json({
          success: true,
          message:"Cart retrieved successfully",
          data: cart
        });

    } catch (error) {
        res.status(500).json({success:false, message:"Error retrieving cart"});
    }
}

async function deleteitemsController(req,res){
    
    const userId = req.user.id || req.user._id;
    try {
        const cart = await Cart.findOneAndDelete({ user: userId });
        if(!cart){
            return res.status(404).json({success:false, message:"Cart not found"});
        }
        res.status(200).json({success:true, message:"Cart deleted successfully", data: null});

    } catch (error) {
        res.status(500).json({success:false, message:"Error deleting cart"});
    }   
}

async function patchitemsController(req,res){
    const userId = req.user.id || req.user._id;
    const { productId } = req.params;
    const { quantity } = req.body;
    try {
        if (!quantity || Number(quantity) < 1) {
            return res.status(400).json({success:false, message:"Quantity must be a number greater than 0"});
        }
        const cart = await Cart.findOne({ user: userId });
        if(!cart){
            return res.status(404).json({success:false, message:"Cart not found"});
        }
        const productIndex = cart.products.findIndex(
          (line) => line.productId.toString() === productId
        );
        if(productIndex === -1){
            return res.status(404).json({success:false, message:"Product not found in cart"});
        }
        cart.products[productIndex].quantity = Number(quantity);
        await cart.save();
        res.status(200).json({success:true, message:"Cart updated successfully", data: cart});
    } catch (error) {
        res.status(500).json({success:false, message:"Error updating cart"});
    }       
}

module.exports = {additemsController, getitemsController, deleteitemsController, patchitemsController};