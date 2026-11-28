import { Router } from 'express';
import { logger } from '../config/logger.js';

const router = Router();

router.get('/', (_req, res) => {
  logger.debug('Prueba de nivel debug en /api/logger-test');
  logger.http('Prueba de nivel http en /api/logger-test');
  logger.info('Prueba de nivel info en /api/logger-test');
  logger.warning('Prueba de nivel warning en /api/logger-test');
  logger.error('Prueba de nivel error en /api/logger-test');
  logger.fatal('Prueba de nivel fatal en /api/logger-test');

  return res.status(200).json({
    ok: true,
    message: 'Se emitieron logs en los niveles debug, http, info, warning, error y fatal.',
  });
});

export default router;