const express = require('express');
const router = express.Router();
const {
  getPlatformStats,
  listUsers,
  listNGOs,
  toggleNgoVerification,
  getAuditLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', listUsers);
router.get('/ngos', listNGOs);
router.put('/ngos/:id/verify', toggleNgoVerification);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
