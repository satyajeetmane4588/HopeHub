const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const cron = require('node-cron');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donations', require('./routes/donations'));
app.use('/api/deliveries', require('./routes/deliveries'));
app.use('/api/admin', require('./routes/admin'));

// Socket.IO for live tracking
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_delivery', (deliveryId) => {
    socket.join(`delivery_${deliveryId}`);
  });

  socket.on('update_location', ({ deliveryId, lat, lng }) => {
    io.to(`delivery_${deliveryId}`).emit('location_update', { lat, lng });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Make io accessible in routes
app.set('io', io);

// Cron: Every 5 min — expire overdue donations
cron.schedule('*/5 * * * *', async () => {
  const Donation = require('./models/Donation');
  const now = new Date();
  await Donation.updateMany(
    { expiresAt: { $lt: now }, status: { $in: ['listed', 'matched'] } },
    { status: 'expired' }
  );
});

// Connect DB and start server
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch(err => console.error('DB Error:', err));