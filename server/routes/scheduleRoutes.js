const express = require('express');
const router = express.Router();
const {
  getVolunteerSchedules,
  getNgoSchedules,
  createSchedule,
  updateScheduleStatus,
} = require('../controllers/scheduleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/volunteer', authorize('volunteer', 'admin'), getVolunteerSchedules);
router.get('/organization', authorize('ngo', 'admin'), getNgoSchedules);
router.post('/', authorize('ngo', 'admin'), createSchedule);
router.put('/:id/status', updateScheduleStatus);

module.exports = router;
