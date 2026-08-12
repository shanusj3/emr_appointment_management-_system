import mongoose from 'mongoose';
import { logger } from '../config/logger';


export const runMigrations = async (): Promise<void> => {
  try {
    const db = mongoose.connection.db;
    if (!db) return;
    const usersCollection = db.collection('users');
    const indexes = await usersCollection.indexes();
    const hasStaleIndex = indexes.some((idx: any) => idx.name === 'phoneNumber_1');

    if (hasStaleIndex) {
      await usersCollection.dropIndex('phoneNumber_1');
      logger.info('✅ Migration: Dropped stale index "phoneNumber_1" from users collection.');
    }
  } catch (err: any) {
    logger.warn(`Migration warning: ${err.message}`);
  }
};
