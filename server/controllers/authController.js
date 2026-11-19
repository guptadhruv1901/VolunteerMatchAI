const User = require('../models/User');
const VolunteerProfile = require('../models/VolunteerProfile');
const Organization = require('../models/Organization');
const { generateToken } = require('../middleware/auth');

/**
 * Register a new user (Volunteer, NGO, or Admin)
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, organizationDetails, volunteerDetails } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const assignedRole = ['volunteer', 'ngo', 'admin'].includes(role) ? role : 'volunteer';

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      status: assignedRole === 'ngo' ? 'pending' : 'active', // NGOs start pending admin approval
    });

    // Create corresponding profile
    if (assignedRole === 'volunteer') {
      await VolunteerProfile.create({
        user: user._id,
        skills: volunteerDetails?.skills || [],
        interests: volunteerDetails?.interests || [],
        bio: volunteerDetails?.bio || '',
        location: volunteerDetails?.location || { city: '', state: '' },
      });
    } else if (assignedRole === 'ngo') {
      await Organization.create({
        user: user._id,
        name: organizationDetails?.name || name,
        category: organizationDetails?.category || 'Community Development',
        mission: organizationDetails?.mission || '',
        description: organizationDetails?.description || '',
        location: organizationDetails?.location || { city: '', state: '' },
        isVerified: false,
      });
    }

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    let profile = null;
    if (user.role === 'volunteer') {
      profile = await VolunteerProfile.findOne({ user: user._id });
    } else if (user.role === 'ngo') {
      profile = await Organization.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get current authenticated user details
 * GET /api/auth/me
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let profile = null;

    if (user.role === 'volunteer') {
      profile = await VolunteerProfile.findOne({ user: user._id });
    } else if (user.role === 'ngo') {
      profile = await Organization.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
};
