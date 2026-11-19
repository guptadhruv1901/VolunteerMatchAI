const express = require('express');
const router = express.Router();
const {
  recordParticipation,
  getVolunteerHistory,
} = require('../controllers/participationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('ngo', 'admin'), recordParticipation);
router.get('/my-history', authorize('volunteer', 'admin'), getVolunteerHistory);

module.exports = router;
