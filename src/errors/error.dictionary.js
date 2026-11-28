export const ERROR_DICTIONARY = Object.freeze({
  NOT_FOUND: {
    httpStatus: 404,
    code: 'RESOURCE_NOT_FOUND',
    type: 'NOT_FOUND',
    defaultMessage: 'El recurso solicitado no existe.',
  },
  USER_NOT_FOUND: {
    httpStatus: 404,
    code: 'USER_NOT_FOUND',
    type: 'NOT_FOUND',
    defaultMessage: 'El usuario especificado no existe.',
  },
  ORDER_NOT_FOUND: {
    httpStatus: 404,
    code: 'ORDER_NOT_FOUND',
    type: 'NOT_FOUND',
    defaultMessage: 'El pedido especificado no existe.',
  },
  DELIVERY_NOT_FOUND: {
    httpStatus: 404,
    code: 'DELIVERY_NOT_FOUND',
    type: 'NOT_FOUND',
    defaultMessage: 'La entrega especificada no existe.',
  },
  VALIDATION_ERROR: {
    httpStatus: 400,
    code: 'VALIDATION_ERROR',
    type: 'VALIDATION_ERROR',
    defaultMessage: 'Los datos enviados no son válidos.',
  },
  INVALID_MOCK_QTY: {
    httpStatus: 400,
    code: 'INVALID_MOCK_QTY',
    type: 'VALIDATION_ERROR',
    defaultMessage: 'La cantidad (qty) debe ser un número entero entre 1 y 100.',
  },
  INVALID_MOCK_COLLECTION: {
    httpStatus: 400,
    code: 'INVALID_MOCK_COLLECTION',
    type: 'VALIDATION_ERROR',
    defaultMessage: 'Colección inválida. Usa: users, orders, deliveries o all.',
  },
  INVALID_STATE: {
    httpStatus: 409,
    code: 'INVALID_STATE',
    type: 'INVALID_STATE',
    defaultMessage: 'La transición o estado actual no es válido para la operación.',
  },
  CONFLICT: {
    httpStatus: 409,
    code: 'CONFLICT_ERROR',
    type: 'CONFLICT',
    defaultMessage: 'Existe un conflicto con el estado actual del recurso.',
  },
  DATABASE_ERROR: {
    httpStatus: 500,
    code: 'DATABASE_ERROR',
    type: 'DATABASE_ERROR',
    defaultMessage: 'Ocurrió un error al operar con la base de datos.',
  },
  INTERNAL_ERROR: {
    httpStatus: 500,
    code: 'INTERNAL_SERVER_ERROR',
    type: 'INTERNAL_ERROR',
    defaultMessage: 'Error interno del servidor.',
  },
});