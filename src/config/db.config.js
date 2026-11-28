import mongoose from 'mongoose';
import { logger } from './logger.js';

export const connectDB = async (mongoUri) => {
  const uri = mongoUri || process.env.MONGODB_URI;
  try {
    await mongoose.connect(uri);
    logger.info('Conexión a MongoDB establecida');
  } catch (error) {
    logger.fatal(`Error crítico al conectar con MongoDB: ${error.message}`);
    process.exit(1);
  }
};