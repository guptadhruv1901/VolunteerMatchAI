const express = require('express');
const router = express.Router();
const {
  getVolunteerRecommendations,
  getOpportunityVolunteerRecommendations,
  calculateSingleMatch,
} = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/recommendations/opportunities', authorize('volunteer', 'admin'), getVolunteerRecommendations);
router.get('/recommendations/volunteers/:opportunityId', authorize('ngo', 'admin'), getOpportunityVolunteerRecommendations);
router.post('/calculate', calculateSingleMatch);

module.exports = router;
