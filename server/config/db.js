import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log('[Database] MONGODB_URI is not set. Skipping DB connection (can be configured later).');
    return;
  }

  try {
    mongoose.set('sanitizeFilter', true);
    const conn = await mongoose.connect(uri);
    console.log(`[Database] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database] Error connecting to MongoDB: ${error.message}`);
    console.warn('[Database] Ensure MongoDB is reachable or check your MONGODB_URI in .env');
  }
};
