const express = require('express');
const router = express.Router();
const {
  applyForOpportunity,
  getMyApplications,
  getNgoApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('volunteer', 'admin'), applyForOpportunity);
router.get('/my-applications', authorize('volunteer', 'admin'), getMyApplications);
router.get('/organization', authorize('ngo', 'admin'), getNgoApplications);
router.put('/:id/status', authorize('ngo', 'admin'), updateApplicationStatus);

module.exports = router;
