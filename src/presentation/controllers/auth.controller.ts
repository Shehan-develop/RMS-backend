import { Request, Response, NextFunction } from 'express';
import { validate } from 'class-validator';
import { IAuthService } from '../../domain/interfaces/service.interface';
import { ILoggerService } from '../../domain/interfaces/service.interface';
import { 
  RegisterDTO, 
  LoginDTO, 
  PasswordResetDTO, 
  ForgotPasswordDTO, 
  RefreshTokenDTO 
} from '../../application/dto/auth.dto';
import { 
  ValidationError, 
  AuthenticationError, 
  NotFoundError 
} from '../../domain/errors/base.error';
import { ApiResponse, AuthResult } from '../../types';

/**
 * Authentication controller handling HTTP requests
 * 
 * @class AuthController
 */
export class AuthController {
  constructor(
    private readonly authService: IAuthService,
    private readonly logger: ILoggerService
  ) {}

  /**
   * User registration endpoint
   */
  public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userData = req.body as RegisterDTO;
      
      // Validate input using DTO
      const validationErrors = await validate(userData);
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process registration
      const result = await this.authService.register(userData);
      
      this.logger.info('User registered successfully', { email: userData.email });
      
      const response: ApiResponse<AuthResult> = {
        success: true,
        data: result,
        message: 'User registered successfully'
      };
      
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * User login endpoint
   */
  public async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const credentials = req.body as LoginDTO;
      
      // Validate input using DTO
      const validationErrors = await validate(credentials);
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process login
      const result = await this.authService.login(credentials);
      
      this.logger.info('User logged in successfully', { email: credentials.email });
      
      const response: ApiResponse<AuthResult> = {
        success: true,
        data: result,
        message: 'Login successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * User logout endpoint
   */
  public async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AuthenticationError('User not authenticated');
      }
      
      await this.authService.logout(userId);
      
      this.logger.info('User logged out successfully', { userId });
      
      const response: ApiResponse<null> = {
        success: true,
        message: 'Logout successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Token refresh endpoint
   */
  public async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body as RefreshTokenDTO;
      
      // Validate input using DTO
      const validationErrors = await validate({ refreshToken });
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process token refresh
      const result = await this.authService.refreshToken(refreshToken);
      
      this.logger.info('Token refreshed successfully');
      
      const response: ApiResponse<AuthResult> = {
        success: true,
        data: result,
        message: 'Token refreshed successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Token validation endpoint
   */
  public async validateToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        throw new AuthenticationError('No token provided');
      }
      
      // Validate token
      const user = await this.authService.validateToken(token);
      
      const response: ApiResponse<{ user: any }> = {
        success: true,
        data: { user },
        message: 'Token is valid'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Forgot password endpoint
   */
  public async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body as ForgotPasswordDTO;
      
      // Validate input using DTO
      const validationErrors = await validate({ email });
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process forgot password request
      await this.authService.forgotPassword(email);
      
      this.logger.info('Password reset email sent', { email });
      
      const response: ApiResponse<null> = {
        success: true,
        message: 'Password reset email sent if account exists'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reset password endpoint
   */
  public async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, newPassword } = req.body as PasswordResetDTO;
      
      // Validate input using DTO
      const validationErrors = await validate({ token, newPassword });
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process password reset
      const success = await this.authService.resetPassword(token, newPassword);
      
      if (!success) {
        throw new NotFoundError('Invalid or expired reset token');
      }
      
      this.logger.info('Password reset successfully');
      
      const response: ApiResponse<null> = {
        success: true,
        message: 'Password reset successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Email verification endpoint
   */
  public async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        throw new ValidationError('Verification token is required');
      }
      
      // Process email verification
      const success = await this.authService.verifyEmail(token);
      
      if (!success) {
        throw new NotFoundError('Invalid or expired verification token');
      }
      
      this.logger.info('Email verified successfully');
      
      const response: ApiResponse<null> = {
        success: true,
        message: 'Email verified successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

