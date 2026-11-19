const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');
const Application = require('../models/Application');

/**
 * List all opportunities with filters & search
 * GET /api/opportunities
 */
exports.getOpportunities = async (req, res, next) => {
  try {
    const { category, workingMode, search, city, experienceLevel, status = 'active', limit = 20, page = 1 } = req.query;

    const filter = {};
    if (status !== 'all') {
      filter.status = status;
    }
    if (category) filter.category = category;
    if (workingMode) filter.workingMode = workingMode;
    if (experienceLevel) filter.experienceLevel = experienceLevel;
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requiredSkills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Opportunity.countDocuments(filter);

    const opportunities = await Opportunity.find(filter)
      .populate('organization', 'name category isVerified location logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      opportunities,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get opportunity details by ID
 * GET /api/opportunities/:id
 */
exports.getOpportunityById = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('organization', 'name category description mission website email isVerified location logo');

    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    res.status(200).json({ success: true, opportunity });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new opportunity (NGO only)
 * POST /api/opportunities
 */
exports.createOpportunity = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(403).json({ success: false, message: 'No registered organization profile found for this user' });
    }

    const {
      title,
      description,
      category,
      requiredSkills,
      optionalSkills,
      experienceLevel,
      workingMode,
      location,
      startDate,
      endDate,
      scheduleTime,
      scheduleSlots,
      capacity,
    } = req.body;

    const opportunity = await Opportunity.create({
      organization: organization._id,
      title,
      description,
      category: category || organization.category,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : (requiredSkills ? requiredSkills.split(',').map(s => s.trim()) : []),
      optionalSkills: Array.isArray(optionalSkills) ? optionalSkills : (optionalSkills ? optionalSkills.split(',').map(s => s.trim()) : []),
      experienceLevel: experienceLevel || 'any',
      workingMode: workingMode || 'hybrid',
      location: location || organization.location,
      startDate,
      endDate,
      scheduleTime: scheduleTime || '',
      scheduleSlots: scheduleSlots || [],
      capacity: capacity ? Number(capacity) : 5,
      status: 'active',
    });

    res.status(201).json({ success: true, opportunity, message: 'Opportunity created successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * Update opportunity (NGO only)
 * PUT /api/opportunities/:id
 */
exports.updateOpportunity = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    let opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    // Verify ownership or admin
    if (req.user.role !== 'admin' && String(opportunity.organization) !== String(organization?._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this opportunity' });
    }

    opportunity = await Opportunity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, opportunity, message: 'Opportunity updated successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete opportunity
 * DELETE /api/opportunities/:id
 */
exports.deleteOpportunity = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    if (req.user.role !== 'admin' && String(opportunity.organization) !== String(organization?._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this opportunity' });
    }

    await opportunity.deleteOne();
    res.status(200).json({ success: true, message: 'Opportunity deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * List opportunities created by logged-in NGO
 * GET /api/opportunities/my-opportunities
 */
exports.getMyOpportunities = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization profile not found' });
    }

    const opportunities = await Opportunity.find({ organization: organization._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: opportunities.length, opportunities });
  } catch (err) {
    next(err);
  }
};
