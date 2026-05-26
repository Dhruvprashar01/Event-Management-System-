const express = require('express');
const router = express.Router();
const { getUserProfile, getBookmarks, updateInterests } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/bookmarks', protect, getBookmarks);
router.put('/interests', protect, updateInterests);
router.get('/:id', getUserProfile);

module.exports = router;
