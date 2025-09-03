# Auth Service API

A robust, scalable authentication service built with Node.js, TypeScript, and Express.js, following Clean Architecture principles.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- Redis 6+
- Firebase Admin SDK credentials

### Installation
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Build the project
npm run build

# Start the service
npm start

# Development mode
npm run dev

# Build executable
npm run build:exe

# Build Windows installer
npm run build:installer:full
```

### Environment Variables
```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/auth-service
MONGODB_DB_NAME=auth-service

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Email (Mailjet)
MAILJET_API_KEY=your-api-key
MAILJET_API_SECRET=your-api-secret
MAILJET_FROM_EMAIL=noreply@yourdomain.com

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

## 🎯 Executable Build

Build your application into a standalone executable that can run on any computer without Node.js installation.

### Quick Build
```bash
# Build for current platform
npm run build:exe

# Build for Windows specifically
npm run build:exe:win

# Build for all platforms
npm run build:exe:all
```

### Running the Executable
- **Windows**: `.\dist\auth-service.exe`
- **Linux**: `./dist/auth-service-linux`
- **macOS**: `./dist/auth-service-macos`

### Distribution
1. Copy the executable to target computer
2. Create `.env` file with configuration
3. Run the executable

📖 **[Full Executable Guide](./EXECUTABLE_BUILD_README.md)** - Complete setup and deployment instructions

## 🪟 Windows Installer

Create a professional Windows installer that installs to Program Files with a proper installation wizard.

### Quick Installer Build
```bash
# Build Windows installer (recommended)
npm run build:installer:full

# Alternative installer builds
npm run build:installer        # Basic installer build
npm run build:installer:clean  # Clean build
```

### Installer Features
- ✅ **Program Files Installation** - Proper system integration
- ✅ **Installation Wizard** - Professional user experience
- ✅ **Desktop & Start Menu Shortcuts** - Easy access
- ✅ **Registry Integration** - Appears in Add/Remove Programs
- ✅ **Clean Uninstall** - Proper removal via Control Panel
- ✅ **Environment Setup** - Includes configuration template

### What Gets Generated
- **`installers/auth-service-setup-1.0.0.exe`** - Main installer (distribute this)
- **`installers/win-unpacked/`** - Unpacked application files

📖 **[Windows Installer Guide](./WINDOWS_INSTALLER_GUIDE.md)** - Complete installer documentation

## 📚 Documentation

### Design System
- **[DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)** - Complete design system overview
- **[ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md)** - Visual architecture diagrams
- **[CODING_STANDARDS.md](./CODING_STANDARDS.md)** - Coding standards and best practices

### API Documentation
- **Swagger UI**: `http://localhost:3000/api-docs`
- **Health Check**: `http://localhost:3000/api/auth/health`

## 🏗️ Architecture

### Clean Architecture Layers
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

## 🔐 Authentication Endpoints

### Public Endpoints
```http
POST   /api/auth/register              # User registration
POST   /api/auth/login                 # User login
POST   /api/auth/driver-login          # Driver-specific login
POST   /api/auth/forgotPassword_sendEmail  # Password reset request
GET    /api/auth/verify-email          # Email verification
GET    /api/auth/health                # Health check
```

### Protected Endpoints
```http
POST   /api/auth/refresh-token         # Token refresh
POST   /api/auth/logout                # User logout
POST   /api/auth/validate-token        # Token validation
POST   /api/auth/reset-password-with-token # Password reset
```

### Authentication Flow
1. **Registration**: Create user account with email verification
2. **Login**: Authenticate and return access + refresh tokens
3. **Token Validation**: Verify access token on protected routes
4. **Token Refresh**: Use refresh token to get new access token
5. **Logout**: Invalidate tokens and clear session

## 🧪 Testing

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

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test suites
npm test -- --testPathPattern=controllers
npm test -- --testPathPattern=services
```

### Test Coverage Requirements
- **Unit Tests**: 90%+ coverage
- **Integration Tests**: 80%+ coverage
- **E2E Tests**: Critical user flows

## 📊 Monitoring & Logging

### Health Checks
```http
GET /api/auth/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600,
  "services": {
    "database": "healthy",
    "redis": "healthy",
    "firebase": "healthy"
  }
}
```

### Logging
- **Structured Logging**: Winston with JSON format
- **Log Levels**: error, warn, info, debug
- **Request Logging**: Automatic request/response logging
- **Error Logging**: Comprehensive error context

### Metrics
- Response time monitoring
- Error rate tracking
- Database query performance
- Redis cache hit rates

## 🔒 Security Features

### Input Validation
- Comprehensive DTO validation with class-validator
- SQL injection prevention through Mongoose
- XSS protection with input sanitization
- Rate limiting for authentication endpoints

### Authentication Security
- JWT tokens with configurable expiration
- Refresh token rotation
- Secure password requirements
- Session management with Redis

### Network Security
- CORS configuration
- Security headers (HSTS, XSS Protection, etc.)
- Rate limiting by IP address
- Request size limits

## 🚀 Deployment

### Docker
```bash
# Build image
docker build -t auth-service .

# Run container
docker run -p 3000:3000 --env-file .env auth-service
```

### Docker Compose
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f auth-service
```

### Environment-Specific Configs
- **Development**: Local MongoDB, Redis, Firebase emulator
- **Staging**: Staging environment with real services
- **Production**: Production services with monitoring

## 📈 Performance

### Optimization Strategies
- **Database Indexing**: Optimized MongoDB indexes
- **Caching**: Redis for session data and frequent queries
- **Connection Pooling**: MongoDB connection management
- **Rate Limiting**: Prevent abuse and ensure fair usage

### Caching Strategy
- **Session Data**: Redis with TTL
- **User Profiles**: Redis cache with invalidation
- **Configuration**: In-memory caching
- **Rate Limiting**: Redis-based counters

## 🔧 Development

### Code Quality Tools
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks
- **Commitlint**: Conventional commit messages

### Development Workflow
1. Create feature branch from `main`
2. Implement feature with tests
3. Run linting and tests
4. Create pull request
5. Code review and approval
6. Merge to `main`

### Code Standards
- Follow TypeScript strict mode
- Use Clean Architecture principles
- Implement comprehensive error handling
- Write meaningful tests
- Document public APIs

## 🤝 Contributing

### Development Setup
```bash
# Clone repository
git clone <repository-url>
cd auth-service

# Install dependencies
npm install

# Setup pre-commit hooks
npm run prepare

# Start development
npm run dev
```

### Code Review Process
- All changes require pull request review
- Tests must pass before merge
- Code coverage requirements must be met
- Security review for authentication changes

### Commit Message Format
```
type(scope): description

feat(auth): add refresh token rotation
fix(validation): resolve email format validation
docs(api): update authentication endpoints
test(service): add unit tests for user service
```

## 📞 Support

### Getting Help
- **Documentation**: Check the design system documents
- **Issues**: Create GitHub issues for bugs or feature requests
- **Discussions**: Use GitHub discussions for questions
- **Security**: Report security issues privately

### Team Contacts
- **Lead Developer**: [Contact Information]
- **DevOps**: [Contact Information]
- **Security**: [Contact Information]

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

---

## 🎯 Quick Reference

### Common Commands
```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Testing
npm test             # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier

# Database
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed database with test data
```

### Key Files
- `src/main.ts` - Application entry point
- `src/server.ts` - Server configuration
- `src/config/` - Configuration management
- `src/presentation/routes/` - API route definitions
- `src/domain/interfaces/` - Domain contracts
- `src/infrastructure/services/` - External service integrations

### Environment Variables
- `.env.example` - Template for environment variables
- `.env.local` - Local development overrides
- `.env.test` - Test environment configuration
- `.env.production` - Production environment configuration

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Maintainer**: Development Team
