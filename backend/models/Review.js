const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    borrower: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure a user can only review an item once
ReviewSchema.index({ item: 1, borrower: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
