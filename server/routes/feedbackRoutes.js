const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getOpportunityFeedback,
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');

router.get('/opportunity/:opportunityId', getOpportunityFeedback);
router.post('/', protect, submitFeedback);

module.exports = router;
