import { logger } from '../config/logger.js';
import { ERROR_DICTIONARY } from '../errors/error.dictionary.js';

function normalizeError(err) {
  if (err?.isOperational) {
    return {
      httpStatus: err.httpStatus,
      code: err.code,
      type: err.type,
      message: err.message,
      details: err.details ?? null,
    };
  }

  if (err?.name === 'CastError') {
    return {
      httpStatus: ERROR_DICTIONARY.VALIDATION_ERROR.httpStatus,
      code: 'INVALID_IDENTIFIER',
      type: ERROR_DICTIONARY.VALIDATION_ERROR.type,
      message: `Valor inválido para el campo "${err.path}".`,
      details: null,
    };
  }

  if (err?.name === 'ValidationError' && err?.errors) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return {
      httpStatus: ERROR_DICTIONARY.VALIDATION_ERROR.httpStatus,
      code: ERROR_DICTIONARY.VALIDATION_ERROR.code,
      type: ERROR_DICTIONARY.VALIDATION_ERROR.type,
      message: 'Error de validación en el esquema de datos.',
      details,
    };
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return {
      httpStatus: ERROR_DICTIONARY.CONFLICT.httpStatus,
      code: 'DUPLICATE_KEY',
      type: ERROR_DICTIONARY.CONFLICT.type,
      message: 'Ya existe un registro con ese valor único.',
      details: fields.length ? { fields } : null,
    };
  }

  return {
    httpStatus: ERROR_DICTIONARY.INTERNAL_ERROR.httpStatus,
    code: ERROR_DICTIONARY.INTERNAL_ERROR.code,
    type: ERROR_DICTIONARY.INTERNAL_ERROR.type,
    message: ERROR_DICTIONARY.INTERNAL_ERROR.defaultMessage,
    details: null,
  };
}

export const errorMiddleware = (err, req, res, _next) => {
  const normalized = normalizeError(err);
  const context = `${req.method} ${req.originalUrl} -> [${normalized.code}] ${normalized.message}`;

  if (err?.isFatal || normalized.code === 'FATAL_ERROR') {
  logger.fatal(context, { stack: err?.stack });
} else if (normalized.httpStatus >= 500) {
  logger.error(context, { stack: err?.stack });
} else {
  logger.warning(context);
}

  return res.status(normalized.httpStatus).json({
    ok: false,
    error: {
      code: normalized.code,
      type: normalized.type,
      message: normalized.message,
      details: normalized.details,
    },
  });
};