import mongoose from 'mongoose';
import { logger } from './logger';
import { env } from './env';

export const connectDatabase = async () => {
  try {
    const mongoUri = env.MONGO_URI || 'mongodb+srv://<db_username>:<db_password>@around32.jphqq7d.mongodb.net/?appName=around32';
    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB successfully');
  } catch (error) {
    logger.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
