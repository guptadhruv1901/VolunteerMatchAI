const mongoose = require('mongoose');

let mongodInstance = null;
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const customUri = process.env.MONGODB_URI;
  const isServerless = Boolean(process.env.VERCEL);

  if (customUri) {
    connectionPromise = mongoose
      .connect(customUri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log(`[Database] Connected to external MongoDB at ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        if (isServerless) {
          throw err;
        }
        console.warn(`[Database] External MongoDB connection failed (${err.message}). Falling back to embedded MongoMemoryServer...`);
        return startMemoryServer();
      });
    return connectionPromise;
  }

  if (isServerless) {
    const err = new Error('MONGODB_URI is not configured in environment variables.');
    err.statusCode = 503;
    throw err;
  }

  return startMemoryServer();
};

const startMemoryServer = async () => {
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
  connectionPromise = null;
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
