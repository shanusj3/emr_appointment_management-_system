import { User } from '../modules/users/user.model';
import { hashPassword } from '../common/utils/hash';
import { logger } from '../config/logger';
import { env } from '../config/env';


export const ensureAdminUser = async (): Promise<void> => {
  try {
    const existingAdmin = await User.findOne({ role: 'superadmin' });

    if (existingAdmin) {
      logger.info(`Admin user already exists: ${existingAdmin.email}`);
      return;
    }

    logger.info('No admin user found. Creating default admin from environment config...');

    const hashedPassword = await hashPassword(env.ADMIN_PASSWORD);

    await User.create({
      email: env.ADMIN_EMAIL,
      password: hashedPassword,
      name: env.ADMIN_NAME,
      role: 'superadmin',
    });

    logger.info(`Admin user created successfully: ${env.ADMIN_EMAIL}`);
  } catch (error) {
    logger.error('Failed to ensure admin user exists:', error);
    throw error;
  }
};
