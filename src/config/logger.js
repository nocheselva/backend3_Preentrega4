import fs from 'node:fs';
import path from 'node:path';
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const CUSTOM_LEVELS = {
  levels: {
    fatal: 0,
    error: 1,
    warning: 2,
    info: 3,
    http: 4,
    debug: 5,
  },
  colors: {
    fatal: 'bold red',
    error: 'red',
    warning: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue',
  },
};

winston.addColors(CUSTOM_LEVELS.colors);

const isProduction = process.env.NODE_ENV === 'production';
const activeLevel = isProduction ? 'info' : 'debug';

const onlyErrorAndFatal = winston.format((info) => {
  if (info.level === 'error' || info.level === 'fatal') {
    return info;
  }
  return false;
})();

const plainFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    const line = `${timestamp} [${level}] ${message}`;
    return stack ? `${line}\n${stack}` : line;
  })
);

const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize({ level: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    const line = `${timestamp} [${level}] ${message}`;
    return stack ? `${line}\n${stack}` : line;
  })
);

const consoleTransport = new winston.transports.Console({
  level: activeLevel,
  format: consoleFormat,
});

const errorFileTransport = new winston.transports.File({
  filename: path.join(LOG_DIR, 'error.log'),
  level: 'error',
  format: winston.format.combine(onlyErrorAndFatal, plainFormat),
});

const dailyRotateTransport = new DailyRotateFile({
  filename: path.join(LOG_DIR, 'app-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '14d',
  level: activeLevel,
  format: plainFormat,
});

export const logger = winston.createLogger({
  levels: CUSTOM_LEVELS.levels,
  level: activeLevel,
  transports: [consoleTransport, errorFileTransport, dailyRotateTransport],
});