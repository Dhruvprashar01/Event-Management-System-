const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  ticketId: {
    type: String,
    unique: true,
    default: () => `EVT-${uuidv4().substring(0, 8).toUpperCase()}`
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'waitlisted', 'attended'],
    default: 'confirmed'
  },
  paymentStatus: {
    type: String,
    enum: ['free', 'paid', 'pending', 'refunded'],
    default: 'free'
  },
  amount: {
    type: Number,
    default: 0
  },
  qrCode: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  checkedIn: {
    type: Boolean,
    default: false
  },
  checkedInAt: {
    type: Date
  },
  reminderSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate registrations
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
