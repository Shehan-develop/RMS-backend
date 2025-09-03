# Auth Service Coding Standards

## Table of Contents
1. [TypeScript Standards](#typescript-standards)
2. [Code Organization](#code-organization)
3. [Naming Conventions](#naming-conventions)
4. [Error Handling](#error-handling)
5. [Async/Await Patterns](#asyncawait-patterns)
6. [Testing Standards](#testing-standards)
7. [Documentation Standards](#documentation-standards)
8. [Security Guidelines](#security-guidelines)
9. [Performance Guidelines](#performance-guidelines)
10. [Code Review Checklist](#code-review-checklist)

## TypeScript Standards

### Type Definitions
```typescript
// ✅ Good: Explicit types for function parameters and return values
export async function createUser(
  userData: CreateUserDTO,
  options?: CreateUserOptions
): Promise<User> {
  // Implementation
}

// ❌ Bad: Implicit any types
export async function createUser(userData, options) {
  // Implementation
}

// ✅ Good: Interface for complex objects
export interface UserProfile {
  readonly id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  roles: UserRole[];
  metadata?: Record<string, unknown>;
}

// ✅ Good: Union types for specific values
export type UserRole = 'user' | 'admin' | 'driver' | 'manager';
export type AuthStatus = 'pending' | 'active' | 'suspended' | 'deleted';
```

### Generic Types
```typescript
// ✅ Good: Generic repository interface
export interface IRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: ID, data: Partial<T>): Promise<T>;
  delete(id: ID): Promise<boolean>;
}

// ✅ Good: Generic service with constraints
export abstract class BaseService<T extends { id: string }> {
  protected abstract repository: IRepository<T>;
  
  async findById(id: string): Promise<T | null> {
    return this.repository.findById(id);
  }
}
```

### Strict Type Checking
```typescript
// Enable strict mode in tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true
  }
}
```

## Code Organization

### File Structure
```typescript
// ✅ Good: Single responsibility per file
// auth.controller.ts - handles HTTP requests
// auth.service.ts - business logic
// auth.repository.ts - data access
// auth.dto.ts - data contracts

// ✅ Good: Clear imports organization
// 1. Node.js built-ins
import { EventEmitter } from 'events';
import { promisify } from 'util';

// 2. Third-party packages
import express from 'express';
import { validate } from 'class-validator';

// 3. Internal modules
import { AuthService } from '../services/auth.service';
import { UserDTO } from '../dto/user.dto';

// 4. Types and interfaces
import type { Request, Response } from 'express';
```

### Class Organization
```typescript
export class AuthController {
  // 1. Static properties
  private static readonly DEFAULT_PAGE_SIZE = 20;
  
  // 2. Instance properties
  private readonly authService: IAuthService;
  private readonly logger: ILoggerService;
  
  // 3. Constructor
  constructor(authService: IAuthService, logger: ILoggerService) {
    this.authService = authService;
    this.logger = logger;
  }
  
  // 4. Public methods
  public async register(req: Request, res: Response): Promise<void> {
    // Implementation
  }
  
  // 5. Private methods
  private validateRequest(data: unknown): boolean {
    // Implementation
  }
}
```

### Method Organization
```typescript
export class UserService {
  // ✅ Good: Logical grouping of methods
  // Authentication methods
  async login(credentials: LoginDTO): Promise<AuthResult> { }
  async logout(userId: string): Promise<void> { }
  async refreshToken(token: string): Promise<AuthResult> { }
  
  // User management methods
  async createUser(userData: CreateUserDTO): Promise<User> { }
  async updateUser(userId: string, updates: UpdateUserDTO): Promise<User> { }
  async deleteUser(userId: string): Promise<boolean> { }
  
  // Utility methods
  private validateEmail(email: string): boolean { }
  private hashPassword(password: string): Promise<string> { }
}
```

## Naming Conventions

### Variables and Functions
```typescript
// ✅ Good: Descriptive names
const userAuthenticationToken = 'jwt-token';
const isUserAuthenticated = true;
const maximumLoginAttempts = 5;

// ❌ Bad: Abbreviated names
const uat = 'jwt-token';
const iua = true;
const mla = 5;

// ✅ Good: Boolean variables start with is/has/can
const isEmailVerified = true;
const hasPermission = false;
const canAccessResource = true;

// ✅ Good: Functions describe actions
async function validateUserCredentials(email: string, password: string): Promise<boolean> { }
async function sendPasswordResetEmail(userEmail: string): Promise<void> { }
async function revokeUserTokens(userId: string): Promise<void> { }
```

### Constants and Enums
```typescript
// ✅ Good: UPPER_SNAKE_CASE for constants
export const MAX_LOGIN_ATTEMPTS = 5;
export const TOKEN_EXPIRY_TIME = 15 * 60 * 1000; // 15 minutes
export const PASSWORD_MIN_LENGTH = 8;

// ✅ Good: PascalCase for enums
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  DELETED = 'deleted'
}

export enum AuthProvider {
  FIREBASE = 'firebase',
  GOOGLE = 'google',
  FACEBOOK = 'facebook'
}
```

### Interfaces and Types
```typescript
// ✅ Good: Interface names start with I for interfaces
export interface IUserService {
  findById(id: string): Promise<User | null>;
  create(userData: CreateUserDTO): Promise<User>;
}

// ✅ Good: Type names are descriptive
export type UserRole = 'admin' | 'user' | 'moderator';
export type AuthResult = SuccessResult | ErrorResult;

// ✅ Good: DTO names end with DTO
export interface CreateUserDTO {
  email: string;
  password: string;
  fullName: string;
}

export interface UpdateUserDTO {
  email?: string;
  fullName?: string;
  isActive?: boolean;
}
```

## Error Handling

### Custom Error Classes
```typescript
// ✅ Good: Base error class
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

// ✅ Good: Specific error types
export class ValidationError extends BaseError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class AuthenticationError extends BaseError {
  constructor(message: string = 'Authentication failed') {
    super(401, 'AUTHENTICATION_ERROR', message);
  }
}

export class AuthorizationError extends BaseError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, 'AUTHORIZATION_ERROR', message);
  }
}
```

### Error Handling in Controllers
```typescript
// ✅ Good: Centralized error handling
export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userData = req.body as RegisterDTO;
      
      // Validate input
      const validationErrors = await validate(userData);
      if (validationErrors.length > 0) {
        throw new ValidationError('Invalid input data', { errors: validationErrors });
      }
      
      // Process request
      const result = await this.authService.register(userData);
      
      res.status(201).json({
        success: true,
        data: result,
        message: 'User registered successfully'
      });
    } catch (error) {
      next(error); // Pass to error handling middleware
    }
  }
}
```

### Error Middleware
```typescript
// ✅ Good: Global error handler
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const logger = req.app.locals.logger as ILoggerService;
  
  // Log error with context
  logger.error('Unhandled error', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id,
    requestId: req.headers['x-request-id']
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
  
  // Handle unknown errors
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
};
```

## Async/Await Patterns

### Proper Error Handling
```typescript
// ✅ Good: Try-catch with async/await
export class AuthService {
  async authenticateUser(credentials: LoginDTO): Promise<AuthResult> {
    try {
      const user = await this.userRepository.findByEmail(credentials.email);
      if (!user) {
        throw new AuthenticationError('Invalid credentials');
      }
      
      const isValidPassword = await this.verifyPassword(
        credentials.password,
        user.passwordHash
      );
      
      if (!isValidPassword) {
        throw new AuthenticationError('Invalid credentials');
      }
      
      return this.generateAuthTokens(user);
    } catch (error) {
      this.logger.error('Authentication failed', {
        email: credentials.email,
        error: error.message
      });
      throw error;
    }
  }
}

// ❌ Bad: Promise chains without proper error handling
authenticateUser(credentials: LoginDTO): Promise<AuthResult> {
  return this.userRepository.findByEmail(credentials.email)
    .then(user => {
      if (!user) throw new Error('User not found');
      return user;
    })
    .then(user => this.verifyPassword(credentials.password, user.passwordHash))
    .then(isValid => {
      if (!isValid) throw new Error('Invalid password');
      return this.generateAuthTokens(user);
    });
}
```

### Parallel Execution
```typescript
// ✅ Good: Parallel execution when possible
export class UserService {
  async getUserProfile(userId: string): Promise<UserProfile> {
    const [user, preferences, permissions] = await Promise.all([
      this.userRepository.findById(userId),
      this.preferencesRepository.findByUserId(userId),
      this.permissionsRepository.findByUserId(userId)
    ]);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    return {
      ...user,
      preferences,
      permissions
    };
  }
}

// ✅ Good: Sequential execution when dependencies exist
async function processUserRegistration(userData: RegisterDTO): Promise<User> {
  // Step 1: Validate input
  const validatedData = await validateUserData(userData);
  
  // Step 2: Check if user exists
  const existingUser = await userRepository.findByEmail(validatedData.email);
  if (existingUser) {
    throw new ConflictError('User already exists');
  }
  
  // Step 3: Create user
  const user = await userRepository.create(validatedData);
  
  // Step 4: Send welcome email (fire and forget)
  this.emailService.sendWelcomeEmail(user.email).catch(error => {
    this.logger.error('Failed to send welcome email', { userId: user.id, error });
  });
  
  return user;
}
```

## Testing Standards

### Test Structure
```typescript
// ✅ Good: Descriptive test descriptions
describe('AuthController', () => {
  describe('POST /api/auth/register', () => {
    it('should create a new user with valid data', async () => {
      // Test implementation
    });
    
    it('should return 400 when email is invalid', async () => {
      // Test implementation
    });
    
    it('should return 409 when user already exists', async () => {
      // Test implementation
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should authenticate user with valid credentials', async () => {
      // Test implementation
    });
    
    it('should return 401 with invalid credentials', async () => {
      // Test implementation
    });
  });
});
```

### Mocking and Test Data
```typescript
// ✅ Good: Factory functions for test data
export class TestDataFactory {
  static createUser(overrides: Partial<User> = {}): User {
    return {
      id: faker.string.uuid(),
      email: faker.internet.email(),
      fullName: faker.person.fullName(),
      emailVerified: false,
      roles: ['user'],
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }
  
  static createLoginDTO(overrides: Partial<LoginDTO> = {}): LoginDTO {
    return {
      email: faker.internet.email(),
      password: 'ValidPassword123!',
      ...overrides
    };
  }
}

// ✅ Good: Proper mocking setup
describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockLogger: jest.Mocked<ILoggerService>;
  
  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn()
    } as jest.Mocked<IUserRepository>;
    
    mockLogger = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn()
    } as jest.Mocked<ILoggerService>;
    
    authService = new AuthService(mockUserRepository, mockLogger);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
});
```

### Integration Tests
```typescript
// ✅ Good: Integration test with test database
describe('Auth API Integration', () => {
  let app: express.Application;
  let testDb: MongoMemoryServer;
  
  beforeAll(async () => {
    testDb = await MongoMemoryServer.create();
    const mongoUri = testDb.getUri();
    
    // Setup test app with test database
    app = createTestApp(mongoUri);
  });
  
  afterAll(async () => {
    await testDb.stop();
  });
  
  beforeEach(async () => {
    // Clear test data before each test
    await clearTestDatabase();
  });
  
  it('should register and login user successfully', async () => {
    // Test full user flow
    const userData = TestDataFactory.createRegisterDTO();
    
    // Register user
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);
    
    // Login with registered user
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: userData.email,
        password: userData.password
      })
      .expect(200);
    
    expect(loginResponse.body.data.accessToken).toBeDefined();
  });
});
```

## Documentation Standards

### JSDoc Comments
```typescript
/**
 * Authentication service for managing user authentication operations
 * 
 * @class AuthService
 * @implements {IAuthService}
 */
export class AuthService implements IAuthService {
  /**
   * Authenticates a user with email and password
   * 
   * @param {LoginDTO} credentials - User login credentials
   * @returns {Promise<AuthResult>} Authentication result with tokens
   * @throws {AuthenticationError} When credentials are invalid
   * @throws {ValidationError} When input validation fails
   * 
   * @example
   * ```typescript
   * const result = await authService.authenticateUser({
   *   email: 'user@example.com',
   *   password: 'password123'
   * });
   * ```
   */
  async authenticateUser(credentials: LoginDTO): Promise<AuthResult> {
    // Implementation
  }
}
```

### Swagger Documentation
```typescript
/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - id
 *         - email
 *         - fullName
 *         - emailVerified
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique user identifier
 *           example: "123e4567-e89b-12d3-a456-426614174000"
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address
 *           example: "user@example.com"
 *         fullName:
 *           type: string
 *           description: User's full name
 *           example: "John Doe"
 *         emailVerified:
 *           type: boolean
 *           description: Whether the user's email is verified
 *           example: false
 *         roles:
 *           type: array
 *           items:
 *             type: string
 *           description: User's assigned roles
 *           example: ["user"]
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: User creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: User last update timestamp
 */
export interface User {
  readonly id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  roles: UserRole[];
  createdAt: Date;
  updatedAt: Date;
}
```

## Security Guidelines

### Input Validation
```typescript
// ✅ Good: Comprehensive input validation
export class UserDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
  
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128, { message: 'Password cannot exceed 128 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    { message: 'Password must contain uppercase, lowercase, number, and special character' }
  )
  password: string;
  
  @IsString({ message: 'Full name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  @Length(2, 100, { message: 'Full name must be between 2 and 100 characters' })
  @Matches(/^[a-zA-Z\s]+$/, { message: 'Full name can only contain letters and spaces' })
  fullName: string;
}
```

### SQL Injection Prevention
```typescript
// ✅ Good: Use parameterized queries with Mongoose
export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    // Mongoose automatically prevents SQL injection
    return this.userModel.findOne({ email }).exec();
  }
  
  async findById(id: string): Promise<User | null> {
    // Use ObjectId validation
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.userModel.findById(id).exec();
  }
}

// ❌ Bad: String concatenation (vulnerable to injection)
async findByEmail(email: string): Promise<User | null> {
  const query = `SELECT * FROM users WHERE email = '${email}'`;
  return this.db.query(query);
}
```

### XSS Prevention
```typescript
// ✅ Good: Sanitize user input
import DOMPurify from 'isomorphic-dompurify';

export class UserService {
  async createUser(userData: CreateUserDTO): Promise<User> {
    // Sanitize user input
    const sanitizedData = {
      ...userData,
      fullName: DOOMpurify.sanitize(userData.fullName),
      email: userData.email.toLowerCase().trim()
    };
    
    return this.userRepository.create(sanitizedData);
  }
}

// ✅ Good: Set security headers
export const securityMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
};
```

## Performance Guidelines

### Database Optimization
```typescript
// ✅ Good: Proper indexing
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    index: true,
    lowercase: true,
    trim: true
  },
  emailVerified: {
    type: Boolean,
    default: false,
    index: true
  },
  roles: [{
    type: String,
    enum: ['user', 'admin', 'driver'],
    index: true
  }]
}, {
  timestamps: true
});

// Compound indexes for common queries
userSchema.index({ email: 1, emailVerified: 1 });
userSchema.index({ roles: 1, emailVerified: 1 });

// ✅ Good: Use projection to limit returned fields
async findUsersByRole(role: UserRole): Promise<UserSummary[]> {
  return this.userModel
    .find({ roles: role })
    .select('id email fullName emailVerified createdAt')
    .lean()
    .exec();
}
```

### Caching Strategy
```typescript
// ✅ Good: Implement caching with Redis
export class CachedUserService implements IUserService {
  constructor(
    private userService: IUserService,
    private redisService: IRedisService,
    private logger: ILoggerService
  ) {}
  
  async findById(id: string): Promise<User | null> {
    const cacheKey = `user:${id}`;
    
    try {
      // Try to get from cache first
      const cachedUser = await this.redisService.get(cacheKey);
      if (cachedUser) {
        return JSON.parse(cachedUser);
      }
      
      // If not in cache, get from service
      const user = await this.userService.findById(id);
      if (user) {
        // Cache for 15 minutes
        await this.redisService.setex(cacheKey, 900, JSON.stringify(user));
      }
      
      return user;
    } catch (error) {
      this.logger.warn('Cache operation failed', { userId: id, error: error.message });
      // Fallback to direct service call
      return this.userService.findById(id);
    }
  }
}
```

### Rate Limiting
```typescript
// ✅ Good: Implement rate limiting
import rateLimit from 'express-rate-limit';

export const createRateLimiters = () => {
  // General API rate limiting
  const generalLimiter = rateLimit({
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
    keyGenerator: (req) => req.ip
  });
  
  // Stricter auth rate limiting
  const authLimiter = rateLimit({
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
    keyGenerator: (req) => req.ip,
    skipSuccessfulRequests: true
  });
  
  return { generalLimiter, authLimiter };
};
```

## Code Review Checklist

### General Code Quality
- [ ] Code follows established patterns and conventions
- [ ] No code duplication (DRY principle)
- [ ] Functions and methods are small and focused
- [ ] Proper error handling implemented
- [ ] Input validation is comprehensive
- [ ] Logging is appropriate and structured

### TypeScript Specific
- [ ] All types are explicitly defined
- [ ] No `any` types used
- [ ] Interfaces are properly implemented
- [ ] Generic types are used appropriately
- [ ] Union types are used for specific values
- [ ] Readonly properties where appropriate

### Security
- [ ] Input validation prevents injection attacks
- [ ] Authentication and authorization properly implemented
- [ ] Sensitive data is not logged
- [ ] Rate limiting is configured
- [ ] Security headers are set
- [ ] No hardcoded secrets or credentials

### Performance
- [ ] Database queries are optimized
- [ ] Proper indexing is implemented
- [ ] Caching strategy is appropriate
- [ ] No N+1 query problems
- [ ] Async operations are handled correctly
- [ ] Memory leaks are prevented

### Testing
- [ ] Unit tests cover all business logic
- [ ] Integration tests cover API endpoints
- [ ] Test coverage meets requirements
- [ ] Mocks are properly configured
- [ ] Test data is isolated
- [ ] Edge cases are tested

### Documentation
- [ ] JSDoc comments for public methods
- [ ] Swagger documentation is complete
- [ ] README is up to date
- [ ] API examples are provided
- [ ] Error codes are documented
- [ ] Deployment instructions are clear

### Error Handling
- [ ] Custom error classes are used
- [ ] Error messages are user-friendly
- [ ] Error logging includes context
- [ ] Global error handler is implemented
- [ ] HTTP status codes are appropriate
- [ ] Error responses follow standard format

---

## Quick Reference

### Common Patterns
```typescript
// Service pattern
export class UserService {
  constructor(
    private repository: IUserRepository,
    private logger: ILoggerService
  ) {}
  
  async findById(id: string): Promise<User | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      this.logger.error('Failed to find user', { userId: id, error });
      throw error;
    }
  }
}

// Repository pattern
export class UserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model.findById(id).lean().exec();
  }
}

// Controller pattern
export class UserController {
  async getUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userService.findById(id);
      
      if (!user) {
        throw new NotFoundError('User not found');
      }
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}
```

### Common Decorators
```typescript
// Validation decorators
@IsEmail()
@IsNotEmpty()
@IsString()
@MinLength(8)
@MaxLength(128)
@Matches(/regex/)
@IsOptional()
@IsEnum(UserRole)

// Swagger decorators
@ApiProperty()
@ApiResponse()
@ApiTags()
@ApiOperation()
@ApiParam()
@ApiBody()
```
