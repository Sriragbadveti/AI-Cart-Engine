const Order = require('../models/order.model.js');
const axios = require('axios');
const { publishToQueue } = require('../brokers/broker.js');
async function createOrderController(req, res) {

    const token = req.cookies.token;

    try {
        const cart = await axios.get('http://localhost:4003/api/cart', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        const products = await Promise.all(cart.data.products.map(async (item) => {
            return await axios.get(`http://localhost:4001/api/products/${item.productId}`);
        })).data.data;

        const priceAmount = 0;
        const orderItems = cart.data.products.map((item, index) => {
            priceAmount += products[index].price * item.quantity;
            if(products.inStock < item.quantity) {
                res.status(400).json({
                    success: false,
                    message: `Product ${products[index].name} is out of stock`   
                });
            }
            return {
                productId: item.productId,
                quantity: item.quantity,
                price: products[index].price
            };
        }
        );

        const order = await Order.create({
            userId: req.user.id,
            items: orderItems,
            totalAmount: priceAmount
        });

        await publishToQueue('seller-dashboard-order-created', {
            orderId: order._id,
            userId: order.userId,
            items: order.items,
            totalAmount: order.totalAmount
        });
        res.status(201).json({
            success: true,
            message: "Order created successfully",
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create order",
            error: error.message
        });
    }
}


async function getOrdersByIdController(req, res) {
    const orderId = req.params.id;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Order retrieved successfully",
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve order",
            error: error.message
        });
    }
}

async function getOrdersByUserIdController(req, res) {
    const userId = req.user.id;
    try {
        const orders = await Order.find({ userId });
        res.status(200).json({
            success: true,
            message: "Orders retrieved successfully",
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve orders",
            error: error.message
        });
    }
}

async function cancelOrderController(req, res) {
    const orderId = req.params.id;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }
        if (order.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to cancel this order"
            });
        }
        order.status = 'cancelled';
        await order.save();
        res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to cancel order",
            error: error.message
        });
    }
}
module.exports = {createOrderController , getOrdersByIdController, getOrdersByUserIdController, cancelOrderController};