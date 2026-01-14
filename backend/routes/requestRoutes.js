const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Item = require('../models/Item');

// CREATE REQUEST
router.post('/', async (req, res) => {
    try {
        const { borrowerId, lenderId, itemId, fromLocation, deliveryLocation, durationDays, totalPrice } = req.body;

        // Basic validation
        if (!borrowerId || !lenderId || !itemId) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const newRequest = new Request({
            borrower: borrowerId,
            lender: lenderId,
            item: itemId,
            fromLocation,
            deliveryLocation,
            durationDays,
            totalPrice
        });

        await newRequest.save();
        res.status(201).json(newRequest);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET INCOMING REQUESTS (For Lender)
router.get('/incoming/:userId', async (req, res) => {
    try {
        const requests = await Request.find({ lender: req.params.userId })
            .populate('borrower', 'name email')
            .populate('item', 'name price borrowPrice imageUrl')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET SENT REQUESTS (For Borrower)
router.get('/sent/:userId', async (req, res) => {
    try {
        const requests = await Request.find({ borrower: req.params.userId })
            .populate('lender', 'name email')
            .populate('item', 'name price borrowPrice imageUrl')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// UPDATE REQUEST STATUS (Approve/Reject/Return)
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const request = await Request.findById(req.params.id);

        if (!request) return res.status(404).json({ message: "Request not found" });

        request.status = status;
        await request.save();

        // If approved, mark item as borrowed
        if (status === 'approved') {
            const item = await Item.findById(request.item);
            if (item) {
                item.availabilityStatus = 'borrowed';
                item.borrower = request.borrower;
                await item.save();
            }
        }

        // If returned, mark item as available
        if (status === 'returned') {
            const item = await Item.findById(request.item);
            if (item) {
                item.availabilityStatus = 'available';
                item.borrower = null;
                await item.save();
            }
        }

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
