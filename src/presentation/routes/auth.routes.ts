import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthMiddleware } from '../middlewares/auth.middleware';
import { RateLimitMiddleware } from '../middlewares/rate-limit.middleware';
import { IAuthService } from '../../domain/interfaces/service.interface';
import { ILoggerService } from '../../domain/interfaces/service.interface';

/**
 * Authentication routes configuration
 * 
 * @class AuthRoutes
 */
export class AuthRoutes {
  private router: Router;
  private authController: AuthController;
  private authMiddleware: AuthMiddleware;
  private rateLimitMiddleware: RateLimitMiddleware;

  constructor(
    authService: IAuthService,
    logger: ILoggerService
  ) {
    this.router = Router();
    this.authController = new AuthController(authService, logger);
    this.authMiddleware = new AuthMiddleware(authService);
    this.rateLimitMiddleware = new RateLimitMiddleware();
    
    this.setupRoutes();
  }

  /**
   * Setup authentication routes
   */
  private setupRoutes(): void {
    // Public routes (no authentication required)
    this.router.post(
      '/register',
      this.rateLimitMiddleware.createAuthLimiter(),
      this.authController.register.bind(this.authController)
    );

    this.router.post(
      '/login',
      this.rateLimitMiddleware.createAuthLimiter(),
      this.authController.login.bind(this.authController)
    );

    this.router.post(
      '/driver-login',
      this.rateLimitMiddleware.createAuthLimiter(),
      this.authController.login.bind(this.authController)
    );

    this.router.post(
      '/forgotPassword_sendEmail',
      this.rateLimitMiddleware.createGeneralLimiter(),
      this.authController.forgotPassword.bind(this.authController)
    );

    this.router.get(
      '/verify-email',
      this.authController.verifyEmail.bind(this.authController)
    );

    // Protected routes (authentication required)
    this.router.post(
      '/refresh-token',
      this.authMiddleware.authenticate,
      this.authController.refreshToken.bind(this.authController)
    );

    this.router.post(
      '/logout',
      this.authMiddleware.authenticate,
      this.authController.logout.bind(this.authController)
    );

    this.router.post(
      '/validate-token',
      this.authMiddleware.authenticate,
      this.authController.validateToken.bind(this.authController)
    );

    this.router.post(
      '/reset-password-with-token',
      this.rateLimitMiddleware.createGeneralLimiter(),
      this.authController.resetPassword.bind(this.authController)
    );

    // Health check endpoint
    this.router.get('/health', this.healthCheck.bind(this));
  }

  /**
   * Health check endpoint
   */
  private async healthCheck(req: any, res: any): Promise<void> {
    res.status(200).json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        service: 'auth-service'
      },
      message: 'Service is healthy'
    });
  }

  /**
   * Get the configured router
   */
  public getRouter(): Router {
    return this.router;
  }
}

