const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const customUri = process.env.MONGODB_URI;

  if (customUri) {
    try {
      const conn = await mongoose.connect(customUri);
      console.log(`[Database] Connected to external MongoDB at ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`[Database] External MongoDB connection failed (${err.message}). Falling back to embedded MongoMemoryServer...`);
    }
  }

  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    const uri = mongodInstance.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`[Database] Autonomous embedded MongoDB running at ${uri}`);
    return conn;
  } catch (err) {
    console.error(`[Database] Critical error initializing MongoDB:`, err.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
