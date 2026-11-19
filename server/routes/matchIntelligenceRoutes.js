const express = require('express');
const router = express.Router();
const {
  getOverviewKPIs,
  getPerformanceAnalytics,
  compareVolunteers,
  recordRecommendationFeedback,
} = require('../controllers/matchIntelligenceController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/overview', getOverviewKPIs);
router.get('/analytics', getPerformanceAnalytics);
router.post('/compare', compareVolunteers);
router.post('/feedback', recordRecommendationFeedback);

module.exports = router;
