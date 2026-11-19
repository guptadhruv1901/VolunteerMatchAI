const express = require('express');
const router = express.Router();
const {
  getAllOrganizations,
  getOrganizationById,
  getMyOrganization,
  updateMyOrganization,
  getNgoDashboardStats,
} = require('../controllers/organizationController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getAllOrganizations);
router.get('/me', protect, authorize('ngo', 'admin'), getMyOrganization);
router.put('/me', protect, authorize('ngo', 'admin'), updateMyOrganization);
router.get('/dashboard-stats', protect, authorize('ngo', 'admin'), getNgoDashboardStats);
router.get('/:id', getOrganizationById);

module.exports = router;
