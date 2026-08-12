import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import routes from './routes';
import { errorHandler } from './common/middleware/error.middleware';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { ensureAdminUser } from './database/seed';
import { runMigrations } from './database/migrations';
import { logger } from './config/logger';

export const createApp = () => {
  const app = express();


  const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(morgan('dev'));


  app.use('/uploads', express.static(uploadDir));


  connectDatabase().then(async () => {
    await runMigrations();
    ensureAdminUser().catch(err => logger.error('Admin bootstrap failed', err));
  });


  app.use('/api/v1', routes);


  app.use(errorHandler);

  return app;
};

export const app = createApp();
