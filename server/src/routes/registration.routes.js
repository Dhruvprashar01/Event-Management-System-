const express = require('express');
const router = express.Router();
const {
  registerForEvent, cancelRegistration, getMyRegistrations,
  getEventAttendees, getTicket
} = require('../controllers/registration.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/my', protect, getMyRegistrations);
router.get('/ticket/:ticketId', protect, getTicket);
router.get('/event/:eventId', protect, getEventAttendees);
router.post('/:eventId', protect, registerForEvent);
router.delete('/:eventId', protect, cancelRegistration);

module.exports = router;
