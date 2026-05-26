const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');

// @desc    Get all events with filters
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      city,
      isFree,
      status = 'published',
      sortBy = 'date',
      order = 'asc',
      featured
    } = req.query;

    const query = { status };

    if (category && category !== 'All') query.category = category;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (isFree === 'true') query.isFree = true;
    if (featured === 'true') query.featured = true;

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') }
      ];
    }

    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sortBy]: sortOrder };

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('organizer', 'name avatar email')
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      events,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name avatar email bio');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Increment views
    event.views += 1;
    await event.save({ validateBeforeSave: false });

    // Check if user is registered
    let isRegistered = false;
    let isBookmarked = false;
    if (req.user) {
      const registration = await Registration.findOne({ user: req.user._id, event: event._id });
      isRegistered = !!registration;
      const user = await User.findById(req.user._id);
      isBookmarked = user.bookmarkedEvents.includes(event._id);
    }

    res.json({ success: true, event, isRegistered, isBookmarked });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (Admin)
const createEvent = async (req, res) => {
  try {
    const eventData = { ...req.body, organizer: req.user._id };

    if (req.file) {
      eventData.image = `/uploads/${req.file.filename}`;
    }

    // Parse JSON fields if they come as strings
    if (typeof eventData.location === 'string') {
      eventData.location = JSON.parse(eventData.location);
    }
    if (typeof eventData.tags === 'string') {
      eventData.tags = JSON.parse(eventData.tags);
    }
    if (typeof eventData.agenda === 'string') {
      eventData.agenda = JSON.parse(eventData.agenda);
    }
    if (typeof eventData.speakers === 'string') {
      eventData.speakers = JSON.parse(eventData.speakers);
    }

    // Set isFree based on price
    eventData.isFree = !eventData.price || parseFloat(eventData.price) === 0;

    const event = await Event.create(eventData);
    await event.populate('organizer', 'name avatar email');

    res.status(201).json({ success: true, message: 'Event created successfully', event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin/Organizer)
const updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Check ownership or admin
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    if (typeof updateData.location === 'string') updateData.location = JSON.parse(updateData.location);
    if (typeof updateData.tags === 'string') updateData.tags = JSON.parse(updateData.tags);
    if (typeof updateData.agenda === 'string') updateData.agenda = JSON.parse(updateData.agenda);
    if (typeof updateData.speakers === 'string') updateData.speakers = JSON.parse(updateData.speakers);

    if (updateData.price !== undefined) {
      updateData.isFree = parseFloat(updateData.price) === 0;
    }

    event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('organizer', 'name avatar email');

    res.json({ success: true, message: 'Event updated successfully', event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin/Organizer)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    await Registration.deleteMany({ event: req.params.id });
    await Event.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle bookmark
// @route   POST /api/events/:id/bookmark
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const eventId = req.params.id;

    const isBookmarked = user.bookmarkedEvents.includes(eventId);

    if (isBookmarked) {
      user.bookmarkedEvents = user.bookmarkedEvents.filter(id => id.toString() !== eventId);
    } else {
      user.bookmarkedEvents.push(eventId);
    }

    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: isBookmarked ? 'Event removed from bookmarks' : 'Event bookmarked',
      isBookmarked: !isBookmarked
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured/upcoming events
// @route   GET /api/events/featured
// @access  Public
const getFeaturedEvents = async (req, res) => {
  try {
    const events = await Event.find({
      status: 'published',
      date: { $gte: new Date() }
    })
      .populate('organizer', 'name avatar')
      .sort({ featured: -1, date: 1 })
      .limit(6);

    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get event categories with counts
// @route   GET /api/events/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Event.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleBookmark,
  getFeaturedEvents,
  getCategories
};
