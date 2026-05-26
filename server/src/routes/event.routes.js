const express = require('express');
const router = express.Router();
const {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
  toggleBookmark, getFeaturedEvents, getCategories
} = require('../controllers/event.controller');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/featured', getFeaturedEvents);
router.get('/categories', getCategories);
router.get('/', getEvents);
router.get('/:id', optionalAuth, getEvent);
router.post('/', protect, adminOnly, upload.single('image'), createEvent);
router.put('/:id', protect, upload.single('image'), updateEvent);
router.delete('/:id', protect, deleteEvent);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
