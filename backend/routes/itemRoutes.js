const express = require("express");
const mongoose = require("mongoose");
const Item = require("../models/Item");
const Request = require("../models/Request");
const router = express.Router();

// CREATE ITEM
router.post("/", async (req, res) => {
  try {
    const { name, description, category, price, borrowPrice, imageUrl, user } = req.body;

    if (!name || !description || !category || !borrowPrice || !user) {
      return res.status(400).json({ message: "Please fill in all required fields" });
    }

    const newItem = new Item({
      name,
      description,
      category,
      price,
      borrowPrice,
      imageUrl,
      user: user.id
    });

    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET ALL ITEMS
router.get("/", async (req, res) => {
  try {
    const items = await Item.find()
      .populate('user', 'name email')
      .populate('borrower', 'name email');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET ITEMS BY USER
router.get("/user/:userId", async (req, res) => {
  try {
    const items = await Item.find({ user: req.params.userId }).populate('user', 'name');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET BORROWED ITEMS BY USER
router.get("/borrowed/:userId", async (req, res) => {
  try {
    const items = await Item.find({ borrower: req.params.userId }).populate('user', 'name email');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// MARK ITEM AS BORROWED
router.put("/:id/borrow", async (req, res) => {
  try {
    const { borrowerId } = req.body;
    if (!borrowerId) return res.status(400).json({ message: "Borrower ID required" });

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.availabilityStatus !== 'available') {
      return res.status(400).json({ message: "Item is not available" });
    }

    item.availabilityStatus = 'borrowed';
    item.borrower = borrowerId;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// MARK ITEM AS RETURNED
router.put("/:id/return", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    // Update Request Status if exists
    if (item.borrower) {
      const activeRequest = await Request.findOne({
        item: item._id,
        borrower: item.borrower,
        status: 'approved'
      });

      if (activeRequest) {
        activeRequest.status = 'returned';
        await activeRequest.save();
      }
    }

    item.availabilityStatus = 'available';
    item.borrower = null;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// UPDATE ITEM
router.put("/:id", async (req, res) => {
  try {
    const { name, description, category, price, borrowPrice, imageUrl, availabilityStatus } = req.body;
    const isValidId = mongoose.Types.ObjectId.isValid(req.params.id);
    if (!isValidId) return res.status(400).json({ message: "Invalid ID format" });

    const item = await Item.findById(req.params.id);

    if (!item) return res.status(404).json({ message: "Item not found" });

    // Update fields
    if (name) item.name = name;
    if (description) item.description = description;
    if (category) item.category = category;
    if (price !== undefined && price !== "") item.price = Number(price);
    if (borrowPrice !== undefined && borrowPrice !== "") item.borrowPrice = Number(borrowPrice);
    if (imageUrl) item.imageUrl = imageUrl;
    if (availabilityStatus) item.availabilityStatus = availabilityStatus;

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE ITEM
router.delete("/:id", async (req, res) => {
  try {
    const isValidId = mongoose.Types.ObjectId.isValid(req.params.id);
    if (!isValidId) return res.status(400).json({ message: "Invalid ID format" });

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
