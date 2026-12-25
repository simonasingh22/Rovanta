const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas.
 * Keeps connection management in one place so the rest of the app
 * never needs to worry about how the database is reached.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('MongoDB unavailable. Check MONGODB_URI and network access.');
    process.exit(1);
  }
};

module.exports = { connectDB };
