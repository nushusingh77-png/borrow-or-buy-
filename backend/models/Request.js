const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
    borrower: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'returned'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    fromLocation: String,
    deliveryLocation: String,
    durationDays: Number,
    totalPrice: Number
});

module.exports = mongoose.model('Request', RequestSchema);
