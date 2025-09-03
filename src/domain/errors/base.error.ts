/**
 * Base error class for application-specific errors
 * 
 * @class BaseError
 * @extends {Error}
 */
export abstract class BaseError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error for invalid input data
 */
export class ValidationError extends BaseError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

/**
 * Authentication error for failed authentication attempts
 */
export class AuthenticationError extends BaseError {
  constructor(message: string = 'Authentication failed') {
    super(401, 'AUTHENTICATION_ERROR', message);
  }
}

/**
 * Authorization error for insufficient permissions
 */
export class AuthorizationError extends BaseError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, 'AUTHORIZATION_ERROR', message);
  }
}

/**
 * Not found error for missing resources
 */
export class NotFoundError extends BaseError {
  constructor(message: string = 'Resource not found') {
    super(404, 'NOT_FOUND_ERROR', message);
  }
}

/**
 * Conflict error for resource conflicts
 */
export class ConflictError extends BaseError {
  constructor(message: string = 'Resource conflict') {
    super(409, 'CONFLICT_ERROR', message);
  }
}

/**
 * Internal server error for unexpected errors
 */
export class InternalServerError extends BaseError {
  constructor(message: string = 'Internal server error') {
    super(500, 'INTERNAL_ERROR', message);
  }
}

