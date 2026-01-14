const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Item = require('../models/Item');

// CREATE REVIEW
router.post('/', async (req, res) => {
    try {
        const { itemId, borrowerId, rating, comment } = req.body;

        if (!itemId || !borrowerId || !rating) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const newReview = new Review({
            item: itemId,
            borrower: borrowerId,
            rating,
            comment
        });

        await newReview.save();
        res.status(201).json(newReview);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "You have already reviewed this item" });
        }
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET REVIEWS FOR ITEM
router.get('/item/:itemId', async (req, res) => {
    try {
        const reviews = await Review.find({ item: req.params.itemId })
            .populate('borrower', 'name profileImage')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET AVERAGE RATING FOR ITEM
router.get('/average/:itemId', async (req, res) => {
    try {
        const reviews = await Review.find({ item: req.params.itemId });
        if (reviews.length === 0) {
            return res.json({ averageRating: 0, totalReviews: 0 });
        }

        const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
        const average = sum / reviews.length;

        res.json({
            averageRating: parseFloat(average.toFixed(1)),
            totalReviews: reviews.length
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
