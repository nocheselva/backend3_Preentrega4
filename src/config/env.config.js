import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVars = ['PORT', 'MONGODB_URI', 'NODE_ENV'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar] || process.env[envVar].trim() === '') {
    throw new Error(`[CRITICAL CONFIG ERROR]: Falta la variable de entorno obligatoria: ${envVar}`);
  }
}

const parsedPort = Number(process.env.PORT);
if (Number.isNaN(parsedPort)) {
  throw new Error('[CRITICAL CONFIG ERROR]: La variable PORT debe ser un número válido.');
}

export const config = Object.freeze({
  port: parsedPort,
  mongoUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV,
});