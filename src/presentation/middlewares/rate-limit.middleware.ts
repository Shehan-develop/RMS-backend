import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

/**
 * Rate limiting middleware for API protection
 * 
 * @class RateLimitMiddleware
 */
export class RateLimitMiddleware {
  /**
   * Create general API rate limiter
   */
  createGeneralLimiter() {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again later'
        }
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req: Request) => req.ip || 'unknown',
      handler: (req: Request, res: Response) => {
        res.status(429).json({
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later'
          }
        });
      }
    });
  }

  /**
   * Create stricter authentication rate limiter
   */
  createAuthLimiter() {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // limit each IP to 5 auth requests per windowMs
      message: {
        success: false,
        error: {
          code: 'AUTH_RATE_LIMIT_EXCEEDED',
          message: 'Too many authentication attempts, please try again later'
        }
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req: Request) => req.ip || 'unknown',
      skipSuccessfulRequests: true, // Don't count successful requests
      handler: (req: Request, res: Response) => {
        res.status(429).json({
          success: false,
          error: {
            code: 'AUTH_RATE_LIMIT_EXCEEDED',
            message: 'Too many authentication attempts, please try again later'
          }
        });
      }
    });
  }

  /**
   * Create password reset rate limiter
   */
  createPasswordResetLimiter() {
    return rateLimit({
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 3, // limit each IP to 3 password reset requests per hour
      message: {
        success: false,
        error: {
          code: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED',
          message: 'Too many password reset attempts, please try again later'
        }
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req: Request) => req.ip || 'unknown',
      handler: (req: Request, res: Response) => {
        res.status(429).json({
          success: false,
          error: {
            code: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED',
            message: 'Too many password reset attempts, please try again later'
          }
        });
      }
    });
  }

  /**
   * Create registration rate limiter
   */
  createRegistrationLimiter() {
    return rateLimit({
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 3, // limit each IP to 3 registration attempts per hour
      message: {
        success: false,
        error: {
          code: 'REGISTRATION_RATE_LIMIT_EXCEEDED',
          message: 'Too many registration attempts, please try again later'
        }
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req: Request) => req.ip || 'unknown',
      handler: (req: Request, res: Response) => {
        res.status(429).json({
          success: false,
          error: {
            code: 'REGISTRATION_RATE_LIMIT_EXCEEDED',
            message: 'Too many registration attempts, please try again later'
          }
        });
      }
    });
  }
}

