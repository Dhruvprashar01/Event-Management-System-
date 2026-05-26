const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Technology', 'Music', 'Sports', 'Art', 'Business', 'Education', 'Health', 'Food', 'Travel', 'Gaming', 'Other']
  },
  image: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  endDate: {
    type: Date
  },
  time: {
    type: String,
    required: [true, 'Event time is required']
  },
  location: {
    venue: { type: String, required: true },
    address: { type: String, default: '' },
    city: { type: String, required: true },
    country: { type: String, default: 'India' },
    isOnline: { type: Boolean, default: false },
    onlineLink: { type: String, default: '' }
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  registeredCount: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative']
  },
  isFree: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'published'
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  requirements: {
    type: String,
    default: ''
  },
  agenda: [{
    time: String,
    activity: String
  }],
  speakers: [{
    name: String,
    bio: String,
    avatar: String
  }],
  views: {
    type: Number,
    default: 0
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Index for search
eventSchema.index({ title: 'text', description: 'text', tags: 'text' });
eventSchema.index({ date: 1, category: 1, status: 1 });

// Virtual for available spots
eventSchema.virtual('availableSpots').get(function() {
  return this.capacity - this.registeredCount;
});

// Virtual for isFull
eventSchema.virtual('isFull').get(function() {
  return this.registeredCount >= this.capacity;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
