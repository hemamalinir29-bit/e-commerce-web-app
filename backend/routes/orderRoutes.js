const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

console.log("ORDER ROUTES FILE LOADED");

// Create a new order
router.post("/", async (req, res) => {
  try {
    const { customerName, customerEmail, customerAddress, products, total } =
      req.body;

    if (
      !customerName ||
      !customerEmail ||
      !customerAddress ||
      !Array.isArray(products) ||
      products.length === 0
    ) {
      return res.status(400).json({
        message: "Please provide all order details.",
      });
    }

    const orderProducts = products.map((item) => ({
      productId: item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const calculatedTotal = orderProducts.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const newOrder = new Order({
      customerName,
      customerEmail,
      customerAddress,
      products: orderProducts,
      total: calculatedTotal,
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({
      message: "Order placed successfully!",
      order: savedOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to place order.",
      error: error.message,
    });
  }
});

// Get all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch orders.",
      error: error.message,
    });
  }
});

module.exports = router;
