const express = require('express');
const router = express.Router();
const { chatAssistant, draftOpportunity, getAiStatus } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.get('/status', getAiStatus);
router.post('/chat', protect, chatAssistant);
router.post('/draft-opportunity', protect, draftOpportunity);

module.exports = router;
