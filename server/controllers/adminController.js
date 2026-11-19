const User = require('../models/User');
const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Match = require('../models/Match');
const RecommendationAuditLog = require('../models/RecommendationAuditLog');

/**
 * Get comprehensive platform statistics for Admin Dashboard
 * GET /api/admin/stats
 */
exports.getPlatformStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const volunteerCount = await User.countDocuments({ role: 'volunteer' });
    const ngoCount = await Organization.countDocuments();
    const pendingNgos = await Organization.countDocuments({ isVerified: false });
    const totalOpportunities = await Opportunity.countDocuments();
    const activeOpportunities = await Opportunity.countDocuments({ status: 'active' });
    const totalApplications = await Application.countDocuments();
    const successfulMatches = await Match.countDocuments({ compatibilityScore: { $gte: 75 } });
    const totalMatchOperations = await RecommendationAuditLog.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        volunteerCount,
        ngoCount,
        pendingNgos,
        totalOpportunities,
        activeOpportunities,
        totalApplications,
        successfulMatches,
        totalMatchOperations,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * List all users with filtering
 * GET /api/admin/users
 */
exports.listUsers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

/**
 * List all NGOs including pending verification
 * GET /api/admin/ngos
 */
exports.listNGOs = async (req, res, next) => {
  try {
    const ngos = await Organization.find({}).populate('user', 'email status createdAt').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: ngos.length, ngos });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin verifies or suspends an NGO
 * PUT /api/admin/ngos/:id/verify
 */
exports.toggleNgoVerification = async (req, res, next) => {
  try {
    const { isVerified } = req.body;
    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      {
        isVerified: Boolean(isVerified),
        verifiedAt: isVerified ? Date.now() : null,
      },
      { new: true }
    );

    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    res.status(200).json({
      success: true,
      organization,
      message: `Organization verification set to ${isVerified}`,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin updates user status (active / suspended)
 * PUT /api/admin/users/:id/status
 */
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'pending', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user,
      message: `User status updated to ${status}`,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get recommendation audit logs for AI fairness review
 * GET /api/admin/audit-logs
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const logs = await RecommendationAuditLog.find({})
      .sort({ timestamp: -1 })
      .limit(50);

    res.status(200).json({ success: true, count: logs.length, logs });
  } catch (err) {
    next(err);
  }
};
