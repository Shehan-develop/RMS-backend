# Auth Service API Design System

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Design Principles](#design-principles)
3. [Code Organization](#code-organization)
4. [API Design Standards](#api-design-standards)
5. [Error Handling](#error-handling)
6. [Security Patterns](#security-patterns)
7. [Data Validation](#data-validation)
8. [Logging & Monitoring](#logging--monitoring)
9. [Testing Strategy](#testing-strategy)
10. [Documentation Standards](#documentation-standards)
11. [Performance Guidelines](#performance-guidelines)
12. [Deployment & Configuration](#deployment--configuration)

## Architecture Overview

### Clean Architecture Pattern
The auth-service follows a **Clean Architecture** approach with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │ Controllers │ │   Routes    │ │    Middlewares      │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │    DTOs     │ │  Use Cases  │ │   Validators        │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                     Domain Layer                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │  Entities   │ │ Interfaces  │ │   Email Templates   │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                 Infrastructure Layer                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │  Services   │ │Repositories │ │   Connections       │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Firebase Admin SDK
- **Caching**: Redis
- **Email**: Mailjet
- **Documentation**: Swagger/OpenAPI 3.0
- **Logging**: Winston
- **Validation**: class-validator + class-transformer

## Design Principles

### 1. Single Responsibility Principle
Each class, function, and module should have one clear purpose:
- Controllers handle HTTP requests/responses
- Services contain business logic
- Repositories manage data access
- DTOs define data contracts

### 2. Dependency Inversion
High-level modules should not depend on low-level modules:
- Use interfaces for abstractions
- Inject dependencies through constructors
- Avoid direct instantiation of concrete classes

### 3. Separation of Concerns
- **Presentation**: HTTP handling, routing, middleware
- **Application**: Use cases, DTOs, validation
- **Domain**: Business entities, interfaces, rules
- **Infrastructure**: External services, databases, caching

### 4. Configuration Management
- Environment-based configuration
- Singleton pattern for config management
- Type-safe configuration interfaces

## Code Organization

### Directory Structure
```
src/
├── application/           # Application layer
│   ├── dto/              # Data Transfer Objects
│   └── use-cases/        # Business use cases
├── config/                # Configuration management
├── domain/                # Domain layer
│   ├── entities/          # Business entities
│   ├── interfaces/        # Domain contracts
│   └── emailTemplates/    # Email content templates
├── infrastructure/        # Infrastructure layer
│   ├── connection.ts      # Database connections
│   ├── repositories/      # Data access layer
│   └── services/          # External service integrations
├── presentation/          # Presentation layer
│   ├── controllers/       # Request handlers
│   ├── middlewares/       # Express middlewares
│   ├── routes/            # Route definitions
│   └── services/          # Presentation services
├── swagger/               # API documentation
├── types/                 # TypeScript type definitions
├── main.ts                # Application entry point
├── server.ts              # Server configuration
└── index.ts               # Module exports
```

### File Naming Conventions
- **PascalCase**: Classes, interfaces, types
- **camelCase**: Functions, variables, methods
- **kebab-case**: File names
- **UPPER_SNAKE_CASE**: Constants

### Import/Export Patterns
```typescript
// Prefer named exports for public APIs
export { AuthController } from './auth.controller';
export { AuthRoutes } from './auth.routes';

// Use default exports sparingly (mainly for main entry points)
export default class Server { ... }

// Group related imports
import { Router, Request, Response } from 'express';
import { ILoggerService } from '@libs/logger';
import { AuthController } from '../controllers/auth.controller';
```

## API Design Standards

### RESTful Endpoint Design
```
POST   /api/auth/register              # User registration
POST   /api/auth/login                 # User login
POST   /api/auth/driver-login          # Driver-specific login
POST   /api/auth/refresh-token         # Token refresh
POST   /api/auth/logout                # User logout
POST   /api/auth/forgotPassword_sendEmail  # Password reset request
POST   /api/auth/validate-token        # Token validation
POST   /api/auth/reset-password-with-token # Password reset
GET    /api/auth/verify-email          # Email verification
GET    /api/auth/health                # Health check
```

### HTTP Status Codes
- **200**: Success
- **201**: Created (registration, login)
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (invalid credentials)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **500**: Internal Server Error

### Response Format Standards
```typescript
// Success Response
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [ ... ]
  }
}
```

### Authentication Flow
1. **Registration**: Create user account with email verification
2. **Login**: Authenticate and return access + refresh tokens
3. **Token Validation**: Verify access token on protected routes
4. **Token Refresh**: Use refresh token to get new access token
5. **Logout**: Invalidate tokens and clear session

## Error Handling

### Error Hierarchy
```typescript
// Base error class
export class BaseError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

// Specific error types
export class ValidationError extends BaseError {
  constructor(message: string, details?: any) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class AuthenticationError extends BaseError {
  constructor(message: string = 'Authentication failed') {
    super(401, 'AUTHENTICATION_ERROR', message);
  }
}
```

### Global Error Handler
```typescript
private setupErrorHandling() {
  this.app.use(
    (err: Error, req: Request, res: Response, next: NextFunction) => {
      this.logger.error('Unhandled error', { 
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method
      });
      
      if (err instanceof BaseError) {
        return res.status(err.statusCode).json({
          success: false,
          error: {
            code: err.code,
            message: err.message,
            details: err.details
          }
        });
      }
      
      res.status(500).json({ 
        success: false,
        error: { 
          code: 'INTERNAL_ERROR',
          message: 'Internal server error' 
        }
      });
    }
  );
}
```

## Security Patterns

### Authentication Middleware
```typescript
export class AuthMiddleware {
  constructor(private authService: IAuthenticationService<UserRecord>) {}

  authenticate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = this.extractToken(req);
      if (!token) {
        throw new AuthenticationError('No token provided');
      }
      
      const decoded = await this.authService.verifyToken(token);
      req.user = decoded;
      next();
    } catch (error) {
      next(new AuthenticationError('Invalid token'));
    }
  };

  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }
}
```

### Token Management
- **Access Token**: Short-lived (15-60 minutes) for API access
- **Refresh Token**: Long-lived (7-30 days) for token renewal
- **Token Storage**: Secure HTTP-only cookies or memory
- **Token Rotation**: Implement refresh token rotation for security

### Input Validation
```typescript
// DTO with validation decorators
export class RegisterDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase, and number'
  })
  password: string;

  @IsString({ message: 'Full name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  fullName: string;
}
```

## Data Validation

### Validation Pipeline
1. **Request Parsing**: Express body parser
2. **DTO Validation**: class-validator decorators
3. **Business Rule Validation**: Domain logic validation
4. **Database Validation**: Mongoose schema validation

### Custom Validators
```typescript
export class CustomValidators {
  static isStrongPassword(value: string): boolean {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    
    return value.length >= minLength && 
           hasUpperCase && 
           hasLowerCase && 
           hasNumbers && 
           hasSpecialChar;
  }
}
```

## Logging & Monitoring

### Logging Strategy
```typescript
// Structured logging with Winston
export class WinstonLoggerService implements ILoggerService {
  private logger: winston.Logger;

  constructor(service: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service },
      transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
      ]
    });
  }

  info(message: string, meta?: any): void {
    this.logger.info(message, meta);
  }

  error(message: string, meta?: any): void {
    this.logger.error(message, meta);
  }
}
```

### Request Logging Middleware
```typescript
export const logRequests = (logger: ILoggerService) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info('HTTP Request', {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
    });
    
    next();
  };
};
```

## Testing Strategy

### Test Structure
```
tests/
├── unit/                 # Unit tests
│   ├── controllers/      # Controller tests
│   ├── services/         # Service tests
│   └── validators/       # Validation tests
├── integration/          # Integration tests
│   ├── api/              # API endpoint tests
│   └── database/         # Database integration tests
└── e2e/                  # End-to-end tests
```

### Testing Patterns
```typescript
// Controller test example
describe('AuthController', () => {
  let controller: AuthController;
  let mockRedisService: jest.Mocked<RedisService>;
  let mockLogger: jest.Mocked<ILoggerService>;

  beforeEach(() => {
    mockRedisService = createMockRedisService();
    mockLogger = createMockLogger();
    controller = new AuthController(mockLogger, mockRedisService);
  });

  describe('register', () => {
    it('should create user successfully', async () => {
      const registerDto: RegisterDTO = {
        email: 'test@example.com',
        password: 'Password123!',
        fullName: 'Test User'
      };

      const result = await controller.register(registerDto);
      
      expect(result.success).toBe(true);
      expect(mockRedisService.set).toHaveBeenCalled();
    });
  });
});
```

## Documentation Standards

### Swagger/OpenAPI Documentation
```typescript
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterDTO'
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
```

### Code Documentation
```typescript
/**
 * Authentication controller handling user authentication operations
 * 
 * @class AuthController
 * @implements {IAuthController}
 */
export class AuthController implements IAuthController {
  /**
   * Registers a new user account
   * 
   * @param {RegisterDTO} registerDto - User registration data
   * @returns {Promise<AuthResponse>} Registration result with tokens
   * @throws {ValidationError} When input validation fails
   * @throws {AuthenticationError} When user creation fails
   */
  async register(registerDto: RegisterDTO): Promise<AuthResponse> {
    // Implementation
  }
}
```

## Performance Guidelines

### Caching Strategy
- **Redis**: Session data, rate limiting, temporary data
- **Memory**: Frequently accessed configuration
- **Database**: Persistent user data with proper indexing

### Database Optimization
```typescript
// Mongoose schema with indexes
const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    index: true 
  },
  emailVerified: { 
    type: Boolean, 
    default: false,
    index: true 
  }
}, {
  timestamps: true
});

// Compound indexes for common queries
userSchema.index({ email: 1, emailVerified: 1 });
```

### Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply to auth routes
app.use('/api/auth', authLimiter);
```

## Deployment & Configuration

### Environment Configuration
```typescript
// Configuration interface
export interface Config {
  database: DatabaseConfig;
  auth: AuthConfig;
  server: ServerConfig;
  firebase: FirebaseConfig;
  mailjet: MailjetConfig;
}

// Environment-based configuration
export const createServerConfig = (env: NodeJS.ProcessEnv): ServerConfig => ({
  port: parseInt(env.PORT || '3000', 10),
  cors: {
    origin: env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true
  },
  swagger: {
    title: env.SWAGGER_TITLE || 'Auth Service API',
    version: env.SWAGGER_VERSION || '1.0.0',
    description: env.SWAGGER_DESCRIPTION || 'Authentication service API'
  }
});
```

### Docker Configuration
```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package*.json ./

EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### Health Checks
```typescript
export class HealthRoutes {
  getRouter(): Router {
    const router = Router();
    
    router.get('/', async (req: Request, res: Response) => {
      const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        services: {
          database: await this.checkDatabase(),
          redis: await this.checkRedis(),
          firebase: await this.checkFirebase()
        }
      };
      
      const isHealthy = Object.values(health.services).every(s => s === 'healthy');
      res.status(isHealthy ? 200 : 503).json(health);
    });
    
    return router;
  }
}
```

---

## Implementation Checklist

### New Feature Development
- [ ] Define domain interfaces and contracts
- [ ] Create DTOs with validation decorators
- [ ] Implement business logic in services
- [ ] Add controller methods with proper error handling
- [ ] Create route definitions
- [ ] Add Swagger documentation
- [ ] Write unit and integration tests
- [ ] Update health checks if needed

### Code Review Checklist
- [ ] Follows naming conventions
- [ ] Implements proper error handling
- [ ] Includes comprehensive logging
- [ ] Has proper TypeScript types
- [ ] Includes Swagger documentation
- [ ] Has appropriate test coverage
- [ ] Follows security best practices
- [ ] Performance considerations addressed

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Health checks passing
- [ ] Logging configured
- [ ] Monitoring alerts set up
- [ ] Rate limiting configured
- [ ] Security headers set
- [ ] SSL/TLS configured (production)
