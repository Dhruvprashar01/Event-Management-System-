const express = require('express');
const router = express.Router();
const {
  getAnalytics, getAllUsers, toggleUserStatus,
  getAllEvents, broadcastNotification, toggleFeatureEvent
} = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.use(protect, adminOnly);

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle', toggleUserStatus);
router.get('/events', getAllEvents);
router.patch('/events/:id/feature', toggleFeatureEvent);
router.post('/notifications/broadcast', broadcastNotification);

module.exports = router;
