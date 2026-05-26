const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const QRCode = require('qrcode');

// @desc    Register for event
// @route   POST /api/registrations/:eventId
// @access  Private
const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status !== 'published') {
      return res.status(400).json({ success: false, message: 'Event is not available for registration' });
    }

    // Check if already registered
    const existingReg = await Registration.findOne({
      user: req.user._id,
      event: req.params.eventId
    });

    if (existingReg) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }

    // Create registration
    const registration = await Registration.create({
      user: req.user._id,
      event: req.params.eventId,
      amount: event.price || 0,
      paymentStatus: event.isFree ? 'free' : 'paid'
    });

    // Generate QR code
    const qrData = JSON.stringify({
      ticketId: registration.ticketId,
      eventId: event._id,
      userId: req.user._id,
      eventTitle: event.title
    });

    const qrCode = await QRCode.toDataURL(qrData);
    registration.qrCode = qrCode;
    await registration.save();

    // Update event registered count
    await Event.findByIdAndUpdate(req.params.eventId, {
      $inc: { registeredCount: 1 }
    });

    // Create notification
    await Notification.create({
      user: req.user._id,
      title: 'Registration Confirmed!',
      message: `You have successfully registered for "${event.title}" on ${new Date(event.date).toLocaleDateString()}`,
      type: 'registration_confirmed',
      relatedEvent: event._id
    });

    await registration.populate([
      { path: 'event', select: 'title date time location image category' },
      { path: 'user', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Successfully registered for the event',
      registration
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:eventId
// @access  Private
const cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      user: req.user._id,
      event: req.params.eventId
    });

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Registration already cancelled' });
    }

    registration.status = 'cancelled';
    await registration.save();

    // Decrease event count
    await Event.findByIdAndUpdate(req.params.eventId, {
      $inc: { registeredCount: -1 }
    });

    res.json({ success: true, message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's registrations
// @route   GET /api/registrations/my
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;

    const total = await Registration.countDocuments(query);
    const registrations = await Registration.find(query)
      .populate('event', 'title date time location image category price isFree status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      registrations,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get event attendees (Admin/Organizer)
// @route   GET /api/registrations/event/:eventId
// @access  Private
const getEventAttendees = async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('user', 'name email avatar phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, registrations, total: registrations.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get ticket details
// @route   GET /api/registrations/ticket/:ticketId
// @access  Private
const getTicket = async (req, res) => {
  try {
    const registration = await Registration.findOne({ ticketId: req.params.ticketId })
      .populate('event', 'title date time location image category organizer')
      .populate('user', 'name email avatar');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Only allow owner or admin
    if (registration.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, registration });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventAttendees,
  getTicket
};
