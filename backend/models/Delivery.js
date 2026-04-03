const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['assigned', 'picked_up', 'in_transit', 'delivered'],
    default: 'assigned'
  },
  currentLocation: {
    lat: Number,
    lng: Number,
    updatedAt: Date
  },
  pickupTime: Date,
  deliveryTime: Date,
  route: [{
    lat: Number,
    lng: Number,
    timestamp: Date
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Delivery', deliverySchema);