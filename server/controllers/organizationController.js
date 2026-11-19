const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');

/**
 * List all verified NGOs (public or authenticated)
 * GET /api/organizations
 */
exports.getAllOrganizations = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = { isVerified: true };

    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const organizations = await Organization.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: organizations.length, organizations });
  } catch (err) {
    next(err);
  }
};

/**
 * Get single NGO details
 * GET /api/organizations/:id
 */
exports.getOrganizationById = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.params.id);
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    const activeOpportunities = await Opportunity.find({ organization: organization._id, status: 'active' });

    res.status(200).json({ success: true, organization, activeOpportunities });
  } catch (err) {
    next(err);
  }
};

/**
 * Get profile for logged-in NGO
 * GET /api/organizations/me
 */
exports.getMyOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization profile not found' });
    }
    res.status(200).json({ success: true, organization });
  } catch (err) {
    next(err);
  }
};

/**
 * Update profile for logged-in NGO
 * PUT /api/organizations/me
 */
exports.updateMyOrganization = async (req, res, next) => {
  try {
    const { name, mission, description, category, registrationNumber, website, email, phone, location, logo } = req.body;

    let organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    if (name) organization.name = name;
    if (mission !== undefined) organization.mission = mission;
    if (description !== undefined) organization.description = description;
    if (category) organization.category = category;
    if (registrationNumber !== undefined) organization.registrationNumber = registrationNumber;
    if (website !== undefined) organization.website = website;
    if (email !== undefined) organization.email = email;
    if (phone !== undefined) organization.phone = phone;
    if (location !== undefined) organization.location = location;
    if (logo !== undefined) organization.logo = logo;

    await organization.save();

    res.status(200).json({ success: true, organization, message: 'Organization profile updated' });
  } catch (err) {
    next(err);
  }
};

/**
 * Get NGO dashboard analytics
 * GET /api/organizations/dashboard-stats
 */
exports.getNgoDashboardStats = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization profile not found' });
    }

    const totalOpportunities = await Opportunity.countDocuments({ organization: organization._id });
    const activeOpportunities = await Opportunity.countDocuments({ organization: organization._id, status: 'active' });

    const totalApplications = await Application.countDocuments({ organization: organization._id });
    const pendingApplications = await Application.countDocuments({ organization: organization._id, status: 'applied' });
    const approvedVolunteers = await Application.countDocuments({ organization: organization._id, status: 'approved' });

    res.status(200).json({
      success: true,
      stats: {
        totalOpportunities,
        activeOpportunities,
        totalApplications,
        pendingApplications,
        approvedVolunteers,
        isVerified: organization.isVerified,
      },
    });
  } catch (err) {
    next(err);
  }
};
