const express = require('express');
const mongoose = require('mongoose');
const { app } = require('./server');
const { connectDB } = require('./config/db');

let seedPromise = null;

const ensureDatabaseReady = async () => {
  if (!process.env.MONGODB_URI) {
    const err = new Error('Database not configured. Set MONGODB_URI in your Vercel project environment variables.');
    err.statusCode = 503;
    throw err;
  }

  await connectDB();

  if (!seedPromise) {
    seedPromise = (async () => {
      const User = require('./models/User');
      const count = await User.countDocuments();
      if (count === 0) {
        const seedData = require('./scripts/seed');
        await seedData();
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }

  await seedPromise;
};

const wrapper = express();

// Public health & docs routes work even before MONGODB_URI is configured
wrapper.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'VolunteerMatch AI Node.js REST API Gateway',
    database: process.env.MONGODB_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'configured')
      : 'not_configured',
    pythonMatchingConfigured: Boolean(process.env.PYTHON_SERVICE_URL),
    aiLiveLLMConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

wrapper.get('/api/docs', app);
wrapper.get('/api/ai/status', app);
wrapper.get('/api/matching-health', async (req, res) => {
  const pythonMatchingClient = require('./services/pythonMatchingClient');
  const status = await pythonMatchingClient.checkHealth();
  res.status(status.online ? 200 : 503).json(status);
});

// Ensure MongoDB connection for all other API routes
wrapper.use(async (req, res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (err) {
    res.status(err.statusCode || 503).json({
      success: false,
      message: err.message,
    });
  }
});

wrapper.use(app);

module.exports = wrapper;
