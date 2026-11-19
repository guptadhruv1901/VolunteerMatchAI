const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');
const Notification = require('../models/Notification');

/**
 * Volunteer applies for an opportunity
 * POST /api/applications
 */
exports.applyForOpportunity = async (req, res, next) => {
  try {
    const { opportunityId, personalStatement } = req.body;
    const volunteerId = req.user._id;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    if (opportunity.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This opportunity is not currently accepting applications' });
    }

    const existingApp = await Application.findOne({ opportunity: opportunityId, volunteer: volunteerId });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'You have already applied for this opportunity' });
    }

    const application = await Application.create({
      opportunity: opportunityId,
      volunteer: volunteerId,
      organization: opportunity.organization,
      personalStatement: personalStatement || '',
      status: 'applied',
    });

    // Notify organization
    const org = await Organization.findById(opportunity.organization);
    if (org?.user) {
      await Notification.create({
        user: org.user,
        title: 'New Volunteer Application',
        message: `${req.user.name} applied for '${opportunity.title}'.`,
        type: 'application_status',
        link: `/ngo/applications`,
      });
    }

    res.status(201).json({
      success: true,
      application,
      message: 'Application submitted successfully!',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get applications submitted by logged-in volunteer
 * GET /api/applications/my-applications
 */
exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ volunteer: req.user._id })
      .populate({
        path: 'opportunity',
        populate: { path: 'organization', select: 'name logo location category' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

/**
 * Get applications for an NGO's opportunities
 * GET /api/applications/organization
 */
exports.getNgoApplications = async (req, res, next) => {
  try {
    const org = await Organization.findOne({ user: req.user._id });
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization profile not found' });
    }

    const { opportunityId, status } = req.query;
    const filter = { organization: org._id };

    if (opportunityId) filter.opportunity = opportunityId;
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate('volunteer', 'name email avatar')
      .populate('opportunity', 'title category workingMode capacity enrolledCount')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

/**
 * NGO updates application status (shortlist, approve, reject, complete)
 * PUT /api/applications/:id/status
 */
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    if (!['shortlisted', 'approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status' });
    }

    const application = await Application.findById(req.params.id)
      .populate('opportunity', 'title organization capacity enrolledCount')
      .populate('volunteer', 'name email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = status;
    application.reviewedAt = Date.now();
    if (notes) application.notes = notes;
    await application.save();

    // If approved, increment opportunity enrolledCount
    if (status === 'approved') {
      await Opportunity.findByIdAndUpdate(application.opportunity._id, {
        $inc: { enrolledCount: 1 },
      });
    }

    // Send notification to volunteer
    await Notification.create({
      user: application.volunteer._id,
      title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your application for '${application.opportunity.title}' has been updated to ${status}.`,
      type: 'application_status',
      link: '/volunteer/applications',
    });

    res.status(200).json({
      success: true,
      application,
      message: `Application marked as ${status}`,
    });
  } catch (err) {
    next(err);
  }
};
