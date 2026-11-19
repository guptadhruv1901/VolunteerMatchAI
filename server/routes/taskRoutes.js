const express = require('express');
const router = express.Router();
const {
  getVolunteerTasks,
  getOpportunityTasks,
  createTask,
  updateTaskStatus,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/volunteer', authorize('volunteer', 'admin'), getVolunteerTasks);
router.get('/opportunity/:opportunityId', authorize('ngo', 'admin'), getOpportunityTasks);
router.post('/', authorize('ngo', 'admin'), createTask);
router.put('/:id/status', updateTaskStatus);

module.exports = router;
