const ParticipationRecord = require('../models/ParticipationRecord');
const VolunteerProfile = require('../models/VolunteerProfile');
const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');

/**
 * Record volunteer participation & completion (NGO or Admin)
 * POST /api/participation
 */
exports.recordParticipation = async (req, res, next) => {
  try {
    const { volunteerId, opportunityId, hoursServed, notes } = req.body;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    const certId = `CERT-VMAI-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const record = await ParticipationRecord.create({
      volunteer: volunteerId,
      opportunity: opportunityId,
      organization: opportunity.organization,
      hoursServed: Number(hoursServed) || 2,
      completionDate: Date.now(),
      certificateId: certId,
      notes: notes || 'Civic volunteering completed successfully.',
      verifiedByNgo: true,
    });

    // Update volunteer profile totals
    await VolunteerProfile.findOneAndUpdate(
      { user: volunteerId },
      {
        $inc: {
          totalHoursServed: Number(hoursServed) || 2,
          completedActivitiesCount: 1,
        },
      }
    );

    res.status(201).json({
      success: true,
      record,
      message: 'Participation record logged and certificate issued successfully!',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get participation and civic history for logged-in volunteer
 * GET /api/participation/my-history
 */
exports.getVolunteerHistory = async (req, res, next) => {
  try {
    const history = await ParticipationRecord.find({ volunteer: req.user._id })
      .populate('opportunity', 'title category workingMode location')
      .populate('organization', 'name category website')
      .sort({ completionDate: -1 });

    const totalHours = history.reduce((acc, curr) => acc + (curr.hoursServed || 0), 0);

    res.status(200).json({
      success: true,
      count: history.length,
      totalHours,
      history,
    });
  } catch (err) {
    next(err);
  }
};
