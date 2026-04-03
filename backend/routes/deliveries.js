const express = require('express');
const router = express.Router();
const Delivery = require('../models/Delivery');
const Donation = require('../models/Donation');
const auth = require('../middleware/auth');

// Get delivery by ID
router.get('/:id', auth, async (req, res) => {
  const delivery = await Delivery.findById(req.params.id)
    .populate('donation donor collector');
  if (!delivery) return res.status(404).json({ error: 'Not found' });
  res.json(delivery);
});

// Update live location
router.patch('/:id/location', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) return res.status(404).json({ error: 'Not found' });

    delivery.currentLocation = { lat, lng, updatedAt: new Date() };
    delivery.route.push({ lat, lng, timestamp: new Date() });
    await delivery.save();

    // Broadcast to all subscribers
    const io = req.app.get('io');
    io.to(`delivery_${req.params.id}`).emit('location_update', { lat, lng });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update delivery status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const delivery = await Delivery.findById(req.params.id);
    delivery.status = status;
    
    if (status === 'picked_up') delivery.pickupTime = new Date();
    if (status === 'delivered') {
      delivery.deliveryTime = new Date();
      await Donation.findByIdAndUpdate(delivery.donation, { status: 'delivered' });
    }

    await delivery.save();

    const io = req.app.get('io');
    io.to(`delivery_${req.params.id}`).emit('status_update', { status });

    res.json(delivery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all deliveries for collector
router.get('/collector/mine', auth, async (req, res) => {
  const deliveries = await Delivery.find({ collector: req.user.id })
    .populate('donation donor')
    .sort({ createdAt: -1 });
  res.json(deliveries);
});

module.exports = router;