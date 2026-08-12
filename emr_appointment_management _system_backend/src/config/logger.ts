import fs from 'fs';
import path from 'path';

const logsDir = path.resolve(process.cwd(), 'backend/logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFilePath = path.join(logsDir, 'app.log');

export const logger = {
  info: (message: string, meta?: any) => {
    const timestamp = new Date().toISOString();
    const formatted = `[INFO] ${timestamp}: ${message} ${meta ? JSON.stringify(meta) : ''}`;
    console.log(formatted);
    fs.appendFileSync(logFilePath, formatted + '\n');
  },
  error: (message: string, error?: any) => {
    const timestamp = new Date().toISOString();
    const formatted = `[ERROR] ${timestamp}: ${message} ${error?.stack || JSON.stringify(error) || ''}`;
    console.error(formatted);
    fs.appendFileSync(logFilePath, formatted + '\n');
  },
  warn: (message: string, meta?: any) => {
    const timestamp = new Date().toISOString();
    const formatted = `[WARN] ${timestamp}: ${message} ${meta ? JSON.stringify(meta) : ''}`;
    console.warn(formatted);
    fs.appendFileSync(logFilePath, formatted + '\n');
  },
  getLogs: () => {
    if (!fs.existsSync(logFilePath)) return [];
    const content = fs.readFileSync(logFilePath, 'utf-8');
    return content.split('\n').filter(Boolean).reverse().slice(0, 100);
  },
  clearLogs: () => {
    if (fs.existsSync(logFilePath)) {
      fs.writeFileSync(logFilePath, '');
    }
  }
};
