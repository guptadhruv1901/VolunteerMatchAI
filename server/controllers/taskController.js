const Task = require('../models/Task');
const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');
const Notification = require('../models/Notification');

/**
 * Get tasks assigned to logged-in volunteer
 * GET /api/tasks/volunteer
 */
exports.getVolunteerTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ volunteer: req.user._id })
      .populate('opportunity', 'title category')
      .populate('organization', 'name')
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

/**
 * Get tasks for an NGO's opportunity
 * GET /api/tasks/opportunity/:opportunityId
 */
exports.getOpportunityTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ opportunity: req.params.opportunityId })
      .populate('volunteer', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

/**
 * Create/assign a new task (NGO)
 * POST /api/tasks
 */
exports.createTask = async (req, res, next) => {
  try {
    const { opportunityId, volunteerId, title, description, dueDate, priority } = req.body;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    const task = await Task.create({
      opportunity: opportunityId,
      volunteer: volunteerId,
      organization: opportunity.organization,
      title,
      description: description || '',
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority || 'medium',
      status: 'todo',
    });

    // Notify volunteer
    await Notification.create({
      user: volunteerId,
      title: 'New Task Assigned',
      message: `You have been assigned a task: '${title}' for '${opportunity.title}'.`,
      type: 'task_assigned',
      link: '/volunteer/tasks',
    });

    res.status(201).json({ success: true, task, message: 'Task assigned successfully!' });
  } catch (err) {
    next(err);
  }
};

/**
 * Update task status (Volunteer or NGO)
 * PUT /api/tasks/:id/status
 */
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['todo', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid task status' });
    }

    const updates = { status };
    if (status === 'completed') {
      updates.completedAt = Date.now();
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('opportunity', 'title');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({ success: true, task, message: `Task status updated to ${status}` });
  } catch (err) {
    next(err);
  }
};
