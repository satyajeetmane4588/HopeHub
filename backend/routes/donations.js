const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const Delivery = require('../models/Delivery');
const auth = require('../middleware/auth');
const { calculateUrgencyScore } = require('../utils/aiMatcher');

// Create donation (Donor only) - NO IMAGE UPLOAD REQUIRED
router.post('/', auth, async (req, res) => {
  try {
    const { 
      foodName, 
      quantity, 
      description, 
      foodType, 
      address, 
      lat, 
      lng, 
      expiresAt, 
      servings 
    } = req.body;

    const urgencyScore = await calculateUrgencyScore({ 
      foodType, 
      expiresAt, 
      quantity, 
      servings 
    });

    const donation = new Donation({
      donor: req.user.id,
      foodName, 
      quantity, 
      description, 
      foodType,
      images: [],
      location: { 
        address, 
        coordinates: { 
          coordinates: [
            parseFloat(lng) || 0, 
            parseFloat(lat) || 0
          ] 
        } 
      },
      expiresAt: new Date(expiresAt),
      urgencyScore, 
      servings: parseInt(servings)
    });

    await donation.save();
    await donation.populate('donor', 'name phone');
    
    res.status(201).json(donation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all active donations
router.get('/', auth, async (req, res) => {
  try {
    const { foodType, status = 'listed' } = req.query;
    let query = { status };
    
    if (foodType) query.foodType = foodType;

    const donations = await Donation.find(query)
      .populate('donor', 'name phone address')
      .populate('assignedTo', 'name phone')
      .sort({ urgencyScore: -1, createdAt: -1 });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept a donation (NGO/Volunteer)
router.patch('/:id/accept', auth, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ error: 'Not found' });
    if (donation.status !== 'listed') return res.status(400).json({ error: 'Already taken' });

    donation.status = 'accepted';
    donation.assignedTo = req.user.id;
    await donation.save();

    const delivery = new Delivery({
      donation: donation._id,
      donor: donation.donor,
      collector: req.user.id,
      status: 'assigned'
    });
    await delivery.save();

    await donation.populate('donor assignedTo');
    res.json({ donation, delivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get donor's own donations
router.get('/my', auth, async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id })
      .populate('assignedTo', 'name phone')
      .sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;