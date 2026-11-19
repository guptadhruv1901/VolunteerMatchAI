const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const path = require('path');

dotenv.config();

const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const volunteerRoutes = require('./routes/volunteerRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const opportunityRoutes = require('./routes/opportunityRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const matchRoutes = require('./routes/matchRoutes');
const matchIntelligenceRoutes = require('./routes/matchIntelligenceRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const taskRoutes = require('./routes/taskRoutes');
const participationRoutes = require('./routes/participationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const server = http.createServer(app);

// Global Middleware
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'VolunteerMatch AI Node.js REST API Gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/match-intelligence', matchIntelligenceRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/participation', participationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// API Documentation JSON
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    title: 'VolunteerMatch AI REST API Documentation',
    version: '1.0.0',
    description: 'REST API Gateway connecting volunteers, NGOs, Python matching microservices, and AI models.',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me'],
      volunteers: ['GET /api/volunteers/me', 'PUT /api/volunteers/me', 'POST /api/volunteers/enhance-bio', 'GET /api/volunteers/dashboard-stats'],
      organizations: ['GET /api/organizations', 'GET /api/organizations/:id', 'GET /api/organizations/me', 'PUT /api/organizations/me', 'GET /api/organizations/dashboard-stats'],
      opportunities: ['GET /api/opportunities', 'GET /api/opportunities/:id', 'POST /api/opportunities', 'PUT /api/opportunities/:id', 'DELETE /api/opportunities/:id', 'GET /api/opportunities/my-opportunities'],
      applications: ['POST /api/applications', 'GET /api/applications/my-applications', 'GET /api/applications/organization', 'PUT /api/applications/:id/status'],
      matches: ['GET /api/matches/recommendations/opportunities', 'GET /api/matches/recommendations/volunteers/:opportunityId', 'POST /api/matches/calculate'],
      matchIntelligence: ['GET /api/match-intelligence/overview', 'GET /api/match-intelligence/analytics', 'POST /api/match-intelligence/compare', 'POST /api/match-intelligence/feedback'],
      schedules: ['GET /api/schedules/volunteer', 'GET /api/schedules/organization', 'POST /api/schedules (with conflict detection)', 'PUT /api/schedules/:id/status'],
      tasks: ['GET /api/tasks/volunteer', 'GET /api/tasks/opportunity/:opportunityId', 'POST /api/tasks', 'PUT /api/tasks/:id/status'],
      participation: ['POST /api/participation', 'GET /api/participation/my-history'],
      feedback: ['POST /api/feedback', 'GET /api/feedback/opportunity/:opportunityId'],
      notifications: ['GET /api/notifications', 'PUT /api/notifications/:id/read', 'PUT /api/notifications/read-all'],
      admin: ['GET /api/admin/stats', 'GET /api/admin/users', 'GET /api/admin/ngos', 'PUT /api/admin/ngos/:id/verify', 'GET /api/admin/audit-logs'],
      ai: ['GET /api/ai/status', 'POST /api/ai/chat', 'POST /api/ai/draft-opportunity'],
    },
  });
});

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Check if initial seeding is needed
  const User = require('./models/User');
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const seedData = require('./scripts/seed');
    await seedData();
  }

  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`VolunteerMatch AI Backend running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`API Docs: http://localhost:${PORT}/api/docs`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`=======================================================`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer };
