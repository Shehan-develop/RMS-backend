# Executable Build Guide

This guide explains how to build your Node.js authentication service into a standalone executable that can run on any computer without requiring Node.js installation.

## Prerequisites

- Node.js 18+ installed on your development machine
- npm or yarn package manager
- Windows, Linux, or macOS development environment

## Quick Start

### 1. Build Executable for Current Platform

```bash
npm run build:exe
```

This will automatically:
- Build the TypeScript code
- Install pkg if needed
- Detect your current platform
- Generate the appropriate executable

### 2. Build Executable for Specific Platform

#### Windows Executable
```bash
npm run build:exe:win
```

#### All Platforms (Windows, Linux, macOS)
```bash
npm run build:exe:all
```

## What Gets Generated

After building, you'll find executables in the `dist/` folder:

- **Windows**: `auth-service.exe`
- **Linux**: `auth-service-linux`
- **macOS**: `auth-service-macos`

## Running the Executable

### Windows
```cmd
.\dist\auth-service.exe
```

### Linux/macOS
```bash
./dist/auth-service-linux
# or
./dist/auth-service-macos
```

## Distribution

### Single Computer
1. Copy the executable file to the target computer
2. Create a `.env` file with your configuration (see Configuration section)
3. Run the executable

### Multiple Computers
1. Build executables for each target platform
2. Create a deployment package with:
   - Executable file
   - `.env` file template
   - README with setup instructions
   - Any required configuration files

## Configuration

The executable still requires environment variables. Create a `.env` file in the same directory as the executable:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/auth-service
MONGODB_DB_NAME=auth-service

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Mailjet Configuration
MAILJET_API_KEY=your-api-key
MAILJET_API_SECRET=your-api-secret

# JWT Configuration
JWT_SECRET=your-jwt-secret

# Server Configuration
PORT=3000
```

## Environment Variables

The following environment variables are required:

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/auth-service` |
| `REDIS_HOST` | Redis server host | `localhost` |
| `REDIS_PORT` | Redis server port | `6379` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Required |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | Required |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email | Required |
| `MAILJET_API_KEY` | Mailjet API key | Required |
| `MAILJET_API_SECRET` | Mailjet API secret | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `PORT` | Server port | `3000` |

## Troubleshooting

### Common Issues

1. **"Missing required environment variables"**
   - Ensure all required environment variables are set in your `.env` file
   - Check that the `.env` file is in the same directory as the executable

2. **"Port already in use"**
   - Change the `PORT` environment variable
   - Stop other services using the same port

3. **"Database connection failed"**
   - Verify MongoDB is running and accessible
   - Check the `MONGODB_URI` in your `.env` file

4. **"Redis connection failed"**
   - Verify Redis is running and accessible
   - Check `REDIS_HOST` and `REDIS_PORT` in your `.env` file

### Debug Mode

To run with additional logging, set the `NODE_ENV` environment variable:

```bash
# Windows
set NODE_ENV=development
.\dist\auth-service.exe

# Linux/macOS
export NODE_ENV=development
./dist/auth-service-linux
```

## Security Considerations

1. **Environment Variables**: Never commit `.env` files to version control
2. **Executable Distribution**: Ensure executables are distributed securely
3. **Network Access**: Configure firewalls to only allow necessary connections
4. **Database Access**: Use strong authentication for database connections

## Performance

- The executable includes all dependencies, so it's larger than the source code
- Startup time may be slightly longer due to bundled dependencies
- Runtime performance is identical to running with Node.js

## Updates

To update the executable:
1. Make your code changes
2. Run `npm run build:exe` again
3. Replace the old executable with the new one
4. Restart the service

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Check that required services (MongoDB, Redis) are running
4. Review the application logs for detailed error messages
