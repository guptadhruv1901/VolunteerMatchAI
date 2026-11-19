const express = require('express');
const router = express.Router();
const {
  getOpportunities,
  getOpportunityById,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  getMyOpportunities,
} = require('../controllers/opportunityController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getOpportunities);
router.get('/my-opportunities', protect, authorize('ngo', 'admin'), getMyOpportunities);
router.get('/:id', getOpportunityById);
router.post('/', protect, authorize('ngo', 'admin'), createOpportunity);
router.put('/:id', protect, authorize('ngo', 'admin'), updateOpportunity);
router.delete('/:id', protect, authorize('ngo', 'admin'), deleteOpportunity);

module.exports = router;
