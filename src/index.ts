import { Server } from './server';
import { configManager } from './config';
import { WinstonLoggerService } from './infrastructure/services/logger.service';

/**
 * Main application entry point
 */
async function main(): Promise<void> {
  const logger = new WinstonLoggerService('auth-service-main');
  
  try {
    logger.info('Starting Auth Service...');
    
    // Validate configuration
    configManager.validateConfig();
    logger.info('Configuration validated successfully');
    
    // Create and initialize server
    const server = new Server();
    await server.initialize();
    
    // Start the server
    await server.start();
    
    logger.info('Auth Service started successfully');
    
  } catch (error) {
    logger.error('Failed to start Auth Service', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the application
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

export { main };

