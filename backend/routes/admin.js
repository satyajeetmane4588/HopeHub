const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Donation = require('../models/Donation');
const Delivery = require('../models/Delivery');

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
};

router.get('/stats', auth, adminOnly, async (req, res) => {
  const [totalDonations, delivered, users, activeNGOs] = await Promise.all([
    Donation.countDocuments(),
    Donation.countDocuments({ status: 'delivered' }),
    User.countDocuments(),
    User.countDocuments({ role: 'ngo', isVerified: true })
  ]);
  res.json({ totalDonations, delivered, users, activeNGOs, wasteReduced: delivered * 2.5 });
});

router.get('/users', auth, adminOnly, async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

router.patch('/users/:id/verify', auth, adminOnly, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
  res.json(user);
});

module.exports = router;