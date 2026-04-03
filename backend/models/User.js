const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { 
    type: String, 
    enum: ['donor', 'ngo', 'volunteer', 'admin'], 
    required: true 
  },
  phone: String,
  address: String,
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: undefined
    },
    coordinates: {
      type: [Number],
      default: undefined
    }
  },
  organizationName: String,
  isVerified: { type: Boolean, default: false },
  googleId: String,
  avatar: String,
  createdAt: { type: Date, default: Date.now }
});

userSchema.index(
  { location: '2dsphere' },
  { sparse: true }
);

userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);