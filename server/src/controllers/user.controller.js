const User = require('../models/User');
const Event = require('../models/Event');

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -bookmarkedEvents');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's bookmarked events
// @route   GET /api/users/bookmarks
// @access  Private
const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarkedEvents',
      match: { status: 'published' },
      populate: { path: 'organizer', select: 'name avatar' }
    });

    res.json({ success: true, events: user.bookmarkedEvents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user interests
// @route   PUT /api/users/interests
// @access  Private
const updateInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { interests },
      { new: true }
    );
    res.json({ success: true, message: 'Interests updated', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getUserProfile, getBookmarks, updateInterests };
