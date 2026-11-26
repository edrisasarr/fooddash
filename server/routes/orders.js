const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

const DELIVERY_FEE = 30;
const STATUSES = ["placed", "preparing", "on_the_way", "delivered", "cancelled"];

// Customer: place an order
router.post("/", protect, async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const { name, phone, street, city, pin } = address || {};
    if (!name || !phone || !street || !city || !pin) {
      return res
        .status(400)
        .json({ message: "Complete delivery address is required" });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const line of items) {
      const qty = Number(line.quantity);
      if (
        !mongoose.isValidObjectId(line.menuItem) ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        qty > 50
      ) {
        return res.status(400).json({ message: "Invalid item in cart" });
      }

      const dish = await MenuItem.findById(line.menuItem);
      if (!dish || !dish.available) {
        return res
          .status(400)
          .json({ message: "An item in your cart is no longer available" });
      }

      // Price comes from the database, never from the browser
      orderItems.push({
        menuItem: dish._id,
        name: dish.name,
        price: dish.price,
        quantity: qty,
      });
      subtotal += dish.price * qty;
    }

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total: subtotal + DELIVERY_FEE,
      address: { name, phone, street, city, pin },
      paymentMethod: paymentMethod === "online" ? "online" : "cod",
    });

    res.status(201).json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Customer: see my own orders
router.get("/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin: see all orders
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// See one order (the owner or an admin)
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const isOwner = order.user.toString() === req.user.id;
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin: change an order's status
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;