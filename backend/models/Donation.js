const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodName: { type: String, required: true },
  quantity: { type: String, required: true },
  description: String,
  foodType: { type: String, enum: ['cooked', 'raw', 'packaged', 'bakery', 'fruits'], required: true },
  images: [String],
  location: {
    address: String,
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number]
    }
  },
  expiresAt: { type: Date, required: true },
  status: {
    type: String,
    enum: ['listed', 'matched', 'accepted', 'in_transit', 'delivered', 'expired', 'cancelled'],
    default: 'listed'
  },
  urgencyScore: { type: Number, default: 0 },
  servings: Number,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

donationSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Donation', donationSchema);