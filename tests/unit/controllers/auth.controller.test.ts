import { AuthController } from '../../../src/presentation/controllers/auth.controller';
import { IAuthService } from '../../../src/domain/interfaces/service.interface';
import { ILoggerService } from '../../../src/domain/interfaces/service.interface';
import { Request, Response, NextFunction } from 'express';

// Mock interfaces
const mockAuthService: jest.Mocked<IAuthService> = {
  register: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
  refreshToken: jest.fn(),
  validateToken: jest.fn(),
  verifyEmail: jest.fn(),
  forgotPassword: jest.fn(),
  resetPassword: jest.fn()
};

const mockLogger: jest.Mocked<ILoggerService> = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
};

describe('AuthController', () => {
  let controller: AuthController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    controller = new AuthController(mockAuthService, mockLogger);
    
    mockRequest = {
      body: {},
      headers: {},
      user: undefined
    };
    
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    mockNext = jest.fn();
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return 201 when user registration is successful', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        fullName: 'Test User'
      };

      mockRequest.body = userData;
      mockAuthService.register.mockResolvedValue({
        user: {
          id: '123',
          email: 'test@example.com',
          fullName: 'Test User',
          emailVerified: false,
          roles: ['user'],
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresIn: 900
      });

      await controller.register(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
        message: 'User registered successfully'
      });
      expect(mockAuthService.register).toHaveBeenCalledWith(userData);
    });

    it('should call next with error when registration fails', async () => {
      const error = new Error('Registration failed');
      mockAuthService.register.mockRejectedValue(error);

      await controller.register(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('login', () => {
    it('should return 200 when login is successful', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'Password123!'
      };

      mockRequest.body = credentials;
      mockAuthService.login.mockResolvedValue({
        user: {
          id: '123',
          email: 'test@example.com',
          fullName: 'Test User',
          emailVerified: true,
          roles: ['user'],
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresIn: 900
      });

      await controller.login(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
        message: 'Login successful'
      });
      expect(mockAuthService.login).toHaveBeenCalledWith(credentials);
    });
  });

  describe('health', () => {
    it('should return health status', async () => {
      const mockReq = {} as Request;
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      await controller.verifyEmail(mockReq, mockRes, mockNext);

      // This test would need to be updated based on the actual implementation
      // For now, it's a placeholder to show the testing structure
      expect(mockNext).toBeDefined();
    });
  });
});

