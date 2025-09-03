import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config';
import { WinstonLoggerService } from './infrastructure/services/logger.service';
import { DatabaseConnection } from './infrastructure/connection';
import { RedisService } from './infrastructure/services/redis.service';
import { AuthRoutes } from './presentation/routes/auth.routes';
import { errorHandler, notFoundHandler } from './presentation/middlewares/error.middleware';
import { IAuthService } from './domain/interfaces/service.interface';

/**
 * Express server configuration and setup
 * 
 * @class Server
 */
export class Server {
  private app: Application;
  private logger: WinstonLoggerService;
  private port: number;

  constructor() {
    this.app = express();
    this.logger = new WinstonLoggerService('auth-service');
    this.port = config.server.port;
  }

  /**
   * Initialize the server
   */
  public async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing server...');
      
      // Setup middleware
      this.setupMiddleware();
      
      // Setup routes
      this.setupRoutes();
      
      // Setup error handling
      this.setupErrorHandling();
      
      // Setup Swagger documentation
      this.setupSwagger();
      
      this.logger.info('Server initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize server', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.server.cors.origin,
      credentials: config.server.cors.credentials,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    }));

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Compression middleware
    this.app.use(compression());

    // Request logging middleware
    this.app.use(this.logRequests.bind(this));
  }

  /**
   * Setup API routes
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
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
    });

    // API routes
    // Note: AuthRoutes requires an IAuthService implementation
    // For now, we'll create a placeholder service
    const placeholderAuthService: IAuthService = {
      register: async () => { throw new Error('Not implemented'); },
      login: async () => { throw new Error('Not implemented'); },
      logout: async () => { throw new Error('Not implemented'); },
      refreshToken: async () => { throw new Error('Not implemented'); },
      validateToken: async () => { throw new Error('Not implemented'); },
      verifyEmail: async () => { throw new Error('Not implemented'); },
      forgotPassword: async () => { throw new Error('Not implemented'); },
      resetPassword: async () => { throw new Error('Not implemented'); }
    };

    const authRoutes = new AuthRoutes(placeholderAuthService, this.logger);
    this.app.use('/api/auth', authRoutes.getRouter());

    // 404 handler for undefined routes
    this.app.use('*', notFoundHandler);
  }

  /**
   * Setup error handling middleware
   */
  private setupErrorHandling(): void {
    this.app.use(errorHandler(this.logger));
  }

  /**
   * Setup Swagger documentation
   */
  private setupSwagger(): void {
    const swaggerOptions = {
      definition: {
        openapi: '3.0.0',
        info: {
          title: config.server.swagger.title,
          version: config.server.swagger.version,
          description: config.server.swagger.description,
        },
        servers: [
          {
            url: `http://localhost:${this.port}`,
            description: 'Development server',
          },
        ],
      },
      apis: ['./src/presentation/routes/*.ts', './src/application/dto/*.ts'],
    };

    const swaggerSpec = swaggerJsdoc(swaggerOptions);
    this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  }

  /**
   * Request logging middleware
   */
  private logRequests(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      this.logger.info('HTTP Request', {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
    });
    
    next();
  }

  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      // Connect to database
      const dbConnection = DatabaseConnection.getInstance(this.logger);
      await dbConnection.connect();

      // Connect to Redis
      const redisService = new RedisService(this.logger);
      await redisService.connect();

      // Start HTTP server
      this.app.listen(this.port, () => {
        this.logger.info(`Server started successfully on port ${this.port}`);
        this.logger.info(`Swagger documentation available at http://localhost:${this.port}/api-docs`);
        this.logger.info(`Health check available at http://localhost:${this.port}/health`);
      });

      // Graceful shutdown
      process.on('SIGINT', this.gracefulShutdown.bind(this));
      process.on('SIGTERM', this.gracefulShutdown.bind(this));

    } catch (error) {
      this.logger.error('Failed to start server', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Graceful shutdown handler
   */
  private async gracefulShutdown(): Promise<void> {
    this.logger.info('Received shutdown signal, shutting down gracefully...');
    
    try {
      // Close database connection
      const dbConnection = DatabaseConnection.getInstance(this.logger);
      await dbConnection.disconnect();
      
      this.logger.info('Server shut down gracefully');
      process.exit(0);
    } catch (error) {
      this.logger.error('Error during graceful shutdown', { error: error instanceof Error ? error.message : 'Unknown error' });
      process.exit(1);
    }
  }

  /**
   * Get the Express application instance
   */
  public getApp(): Application {
    return this.app;
  }
}

