import { Request, Response, NextFunction } from 'express';
import { BaseError } from '../../domain/errors/base.error';
import { ILoggerService } from '../../domain/interfaces/service.interface';

/**
 * Global error handling middleware
 * 
 * @param logger - Logger service instance
 * @returns Express error handling middleware
 */
export const errorHandler = (logger: ILoggerService) => {
  return (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    // Log error with context
    logger.error('Unhandled error', {
      error: error.message,
      stack: error.stack,
      path: req.path,
      method: req.method,
      userId: req.user?.id,
      requestId: req.headers['x-request-id'],
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });

    // Handle known error types
    if (error instanceof BaseError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      });
      return;
    }

    // Handle validation errors from class-validator
    if (error.name === 'ValidationError') {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: error.message
        }
      });
      return;
    }

    // Handle MongoDB duplicate key errors
    if (error.name === 'MongoError' && (error as any).code === 11000) {
      res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_KEY_ERROR',
          message: 'Resource already exists',
          details: 'A resource with this identifier already exists'
        }
      });
      return;
    }

    // Handle MongoDB cast errors (invalid ObjectId)
    if (error.name === 'CastError') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID_ERROR',
          message: 'Invalid identifier',
          details: 'The provided identifier is not valid'
        }
      });
      return;
    }

    // Handle unknown errors
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      }
    });
  };
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
      details: `The requested route ${req.method} ${req.path} does not exist`
    }
  });
};

