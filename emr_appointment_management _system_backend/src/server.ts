import 'dotenv/config'; 
import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';

const PORT = env.PORT;

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server started and listening on http://0.0.0.0:${PORT}`);
  logger.info(`API Base URL: http://0.0.0.0:${PORT}/api/v1`);
});
