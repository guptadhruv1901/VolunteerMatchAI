const Schedule = require('../models/Schedule');
const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');
const Notification = require('../models/Notification');
const conflictDetectionService = require('../services/conflictDetectionService');

/**
 * Get schedules for logged-in volunteer
 * GET /api/schedules/volunteer
 */
exports.getVolunteerSchedules = async (req, res, next) => {
  try {
    const schedules = await Schedule.find({ volunteer: req.user._id })
      .populate('opportunity', 'title category location workingMode')
      .populate('organization', 'name phone email')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({ success: true, count: schedules.length, schedules });
  } catch (err) {
    next(err);
  }
};

/**
 * Get schedules for logged-in NGO
 * GET /api/schedules/organization
 */
exports.getNgoSchedules = async (req, res, next) => {
  try {
    const org = await Organization.findOne({ user: req.user._id });
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization profile not found' });
    }

    const schedules = await Schedule.find({ organization: org._id })
      .populate('opportunity', 'title')
      .populate('volunteer', 'name email phone avatar')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({ success: true, count: schedules.length, schedules });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new schedule slot with Conflict Detection Algorithm
 * POST /api/schedules
 */
exports.createSchedule = async (req, res, next) => {
  try {
    const { opportunityId, volunteerId, title, date, startTime, endTime, forceOverride } = req.body;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    // Run Conflict Detection
    const conflictCheck = await conflictDetectionService.checkConflict(
      volunteerId,
      date,
      startTime,
      endTime
    );

    if (conflictCheck.hasConflict && !forceOverride) {
      return res.status(409).json({
        success: false,
        conflict: true,
        message: conflictCheck.reason,
        conflictingSchedule: conflictCheck.conflictingSchedule,
      });
    }

    const schedule = await Schedule.create({
      opportunity: opportunityId,
      volunteer: volunteerId,
      organization: opportunity.organization,
      title: title || `Shift for ${opportunity.title}`,
      date: new Date(date),
      startTime,
      endTime,
      hasConflict: conflictCheck.hasConflict,
      conflictReason: conflictCheck.reason || '',
      status: 'scheduled',
    });

    // Notify volunteer
    await Notification.create({
      user: volunteerId,
      title: 'New Volunteer Schedule Assigned',
      message: `You have been scheduled for '${opportunity.title}' on ${new Date(date).toLocaleDateString()} from ${startTime} to ${endTime}.`,
      type: 'schedule_update',
      link: '/volunteer/schedules',
    });

    res.status(201).json({
      success: true,
      schedule,
      message: 'Schedule created successfully!',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update schedule status
 * PUT /api/schedules/:id/status
 */
exports.updateScheduleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const schedule = await Schedule.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    res.status(200).json({ success: true, schedule, message: 'Schedule updated' });
  } catch (err) {
    next(err);
  }
};
