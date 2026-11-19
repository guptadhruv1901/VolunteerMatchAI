const express = require('express');
const router = express.Router();
const { getMyProfile, updateMyProfile, enhanceBio, getDashboardStats } = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('volunteer', 'admin'));

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.post('/enhance-bio', enhanceBio);
router.get('/dashboard-stats', getDashboardStats);

module.exports = router;
