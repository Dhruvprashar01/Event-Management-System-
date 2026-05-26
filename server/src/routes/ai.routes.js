const express = require('express');
const router = express.Router();
const { chat, getRecommendations, getChatHistory, clearChatHistory } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/chat', protect, chat);
router.get('/recommendations', protect, getRecommendations);
router.get('/history', protect, getChatHistory);
router.delete('/history', protect, clearChatHistory);

module.exports = router;
