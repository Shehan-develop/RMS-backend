import { Request, Response, NextFunction } from 'express';
import { IAuthService } from '../../domain/interfaces/service.interface';
import { AuthenticationError } from '../../domain/errors/base.error';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        roles: string[];
      };
    }
  }
}

/**
 * Authentication middleware for protecting routes
 * 
 * @class AuthMiddleware
 */
export class AuthMiddleware {
  constructor(private authService: IAuthService) {}

  /**
   * Authenticate user using JWT token
   */
  authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = this.extractToken(req);
      if (!token) {
        throw new AuthenticationError('No token provided');
      }
      
      const user = await this.authService.validateToken(token);
      req.user = {
        id: user.id,
        email: user.email,
        roles: user.roles
      };
      
      next();
    } catch (error) {
      next(new AuthenticationError('Invalid token'));
    }
  };

  /**
   * Check if user has required role
   */
  requireRole = (requiredRole: string) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        return next(new AuthenticationError('User not authenticated'));
      }

      if (!req.user.roles.includes(requiredRole)) {
        return next(new AuthenticationError('Insufficient permissions'));
      }

      next();
    };
  };

  /**
   * Check if user has any of the required roles
   */
  requireAnyRole = (requiredRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        return next(new AuthenticationError('User not authenticated'));
      }

      const hasRequiredRole = requiredRoles.some(role => req.user!.roles.includes(role));
      if (!hasRequiredRole) {
        return next(new AuthenticationError('Insufficient permissions'));
      }

      next();
    };
  };

  /**
   * Check if user has all required roles
   */
  requireAllRoles = (requiredRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        return next(new AuthenticationError('User not authenticated'));
      }

      const hasAllRequiredRoles = requiredRoles.every(role => req.user!.roles.includes(role));
      if (!hasAllRequiredRoles) {
        return next(new AuthenticationError('Insufficient permissions'));
      }

      next();
    };
  };

  /**
   * Extract token from request headers
   */
  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }
}

