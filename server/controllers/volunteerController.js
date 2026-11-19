const VolunteerProfile = require('../models/VolunteerProfile');
const User = require('../models/User');
const Application = require('../models/Application');
const ParticipationRecord = require('../models/ParticipationRecord');
const aiService = require('../services/aiService');

/**
 * Get profile for logged-in volunteer
 * GET /api/volunteers/me
 */
exports.getMyProfile = async (req, res, next) => {
  try {
    let profile = await VolunteerProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await VolunteerProfile.create({ user: req.user._id });
    }
    res.status(200).json({ success: true, profile });
  } catch (err) {
    next(err);
  }
};

/**
 * Update profile for logged-in volunteer
 * PUT /api/volunteers/me
 */
exports.updateMyProfile = async (req, res, next) => {
  try {
    const { headline, bio, phone, location, skills, interests, experienceYears, preferredModes, availability } = req.body;

    let profile = await VolunteerProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new VolunteerProfile({ user: req.user._id });
    }

    if (headline !== undefined) profile.headline = headline;
    if (bio !== undefined) profile.bio = bio;
    if (phone !== undefined) profile.phone = phone;
    if (location !== undefined) profile.location = location;
    if (skills !== undefined) profile.skills = skills;
    if (interests !== undefined) profile.interests = interests;
    if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
    if (preferredModes !== undefined) profile.preferredModes = preferredModes;
    if (availability !== undefined) profile.availability = availability;

    await profile.save();

    res.status(200).json({ success: true, profile, message: 'Profile updated successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * AI Enhance volunteer profile bio
 * POST /api/volunteers/enhance-bio
 */
exports.enhanceBio = async (req, res, next) => {
  try {
    const { rawBio } = req.body;
    const profile = await VolunteerProfile.findOne({ user: req.user._id });

    const result = await aiService.enhanceVolunteerProfile({
      rawBio: rawBio || profile?.bio || '',
      skills: profile?.skills || [],
      interests: profile?.interests || [],
      experienceYears: profile?.experienceYears || 0,
    });

    res.status(200).json({ success: true, enhancedBio: result.enhancedBio, provider: result.provider });
  } catch (err) {
    next(err);
  }
};

/**
 * Get volunteer dashboard analytics
 * GET /api/volunteers/dashboard-stats
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const profile = await VolunteerProfile.findOne({ user: userId });
    const totalApplications = await Application.countDocuments({ volunteer: userId });
    const approvedApplications = await Application.countDocuments({ volunteer: userId, status: 'approved' });
    const pendingApplications = await Application.countDocuments({ volunteer: userId, status: 'applied' });
    
    const records = await ParticipationRecord.find({ volunteer: userId });
    const totalHours = records.reduce((acc, curr) => acc + (curr.hoursServed || 0), 0);
    const completedActivities = records.length;

    // Calculate profile completion percentage
    let completion = 20;
    if (profile?.bio) completion += 20;
    if (profile?.skills?.length > 0) completion += 20;
    if (profile?.availability?.length > 0) completion += 20;
    if (profile?.location?.city) completion += 20;

    res.status(200).json({
      success: true,
      stats: {
        profileCompletion: completion,
        totalHours,
        completedActivities,
        totalApplications,
        approvedApplications,
        pendingApplications,
        rating: profile?.rating || 5.0,
      },
    });
  } catch (err) {
    next(err);
  }
};
