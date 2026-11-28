import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.config.js';
import { logger } from './config/logger.js';

const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI;

const startServer = async () => {
  try {
    await connectDB(MONGODB_URI);

    app.listen(PORT, () => {
      const env = process.env.NODE_ENV || 'development';
      logger.info(`Servidor ShipNow escuchando en el puerto ${PORT}`);
      logger.debug(`Entorno activo: ${env}`);
    });
  } catch (error) {
    logger.fatal(`Falla crítica al iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
};

startServer();