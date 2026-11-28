import { ERROR_DICTIONARY } from './error.dictionary.js';

export class AppError extends Error {
  constructor(entry = ERROR_DICTIONARY.INTERNAL_ERROR, message, details = null) {
    super(message || entry.defaultMessage);
    this.name = this.constructor.name;
    this.httpStatus = entry.httpStatus;
    this.code = entry.code;
    this.type = entry.type;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(entry = ERROR_DICTIONARY.NOT_FOUND, message, details = null) {
    super(entry, message, details);
  }
}

export class UserNotFoundError extends NotFoundError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.USER_NOT_FOUND, message, details);
  }
}

export class OrderNotFoundError extends NotFoundError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.ORDER_NOT_FOUND, message, details);
  }
}

export class DeliveryNotFoundError extends NotFoundError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.DELIVERY_NOT_FOUND, message, details);
  }
}

export class ValidationError extends AppError {
  constructor(message, details = null, entry = ERROR_DICTIONARY.VALIDATION_ERROR) {
    super(entry, message, details);
  }
}

export class InvalidMockQtyError extends ValidationError {
  constructor(message, details = null) {
    super(message, details, ERROR_DICTIONARY.INVALID_MOCK_QTY);
  }
}

export class InvalidMockCollectionError extends ValidationError {
  constructor(message, details = null) {
    super(message, details, ERROR_DICTIONARY.INVALID_MOCK_COLLECTION);
  }
}

export class InvalidStateError extends AppError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.INVALID_STATE, message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.CONFLICT, message, details);
  }
}

export class DatabaseError extends AppError {
  constructor(message, details = null) {
    super(ERROR_DICTIONARY.DATABASE_ERROR, message, details);
  }
}