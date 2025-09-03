import mongoose from 'mongoose';
import { config } from '../config';
import { ILoggerService } from '../domain/interfaces/service.interface';

/**
 * Database connection manager
 * 
 * @class DatabaseConnection
 */
export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private isConnected = false;
  private logger: ILoggerService;

  private constructor(logger: ILoggerService) {
    this.logger = logger;
  }

  /**
   * Get singleton instance
   */
  public static getInstance(logger: ILoggerService): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection(logger);
    }
    return DatabaseConnection.instance;
  }

  /**
   * Connect to MongoDB
   */
  public async connect(): Promise<void> {
    if (this.isConnected) {
      this.logger.info('Database already connected');
      return;
    }

    try {
      const { uri, options } = config.database;
      
      this.logger.info('Connecting to MongoDB...', { uri: uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@') });
      
      await mongoose.connect(uri, {
        ...options,
        bufferCommands: false
      });

      this.isConnected = true;
      this.logger.info('MongoDB connected successfully');

      // Handle connection events
      mongoose.connection.on('error', (error) => {
        this.logger.error('MongoDB connection error', { error: error.message });
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        this.logger.warn('MongoDB disconnected');
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        this.logger.info('MongoDB reconnected');
        this.isConnected = true;
      });

      // Graceful shutdown
      process.on('SIGINT', this.gracefulShutdown.bind(this));
      process.on('SIGTERM', this.gracefulShutdown.bind(this));

    } catch (error) {
      this.logger.error('Failed to connect to MongoDB', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Disconnect from MongoDB
   */
  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      this.logger.info('MongoDB disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting from MongoDB', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Check if database is connected
   */
  public isDatabaseConnected(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  /**
   * Get database health status
   */
  public async getHealthStatus(): Promise<'healthy' | 'unhealthy'> {
    try {
      if (!this.isDatabaseConnected()) {
        return 'unhealthy';
      }

      // Ping the database
      const db = mongoose.connection.db;
      if (!db) {
        return 'unhealthy';
      }
      await db.admin().ping();
      return 'healthy';
    } catch (error) {
      this.logger.error('Database health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
      return 'unhealthy';
    }
  }

  /**
   * Graceful shutdown handler
   */
  private async gracefulShutdown(): Promise<void> {
    this.logger.info('Received shutdown signal, closing database connection...');
    
    try {
      await this.disconnect();
      this.logger.info('Database connection closed gracefully');
      process.exit(0);
    } catch (error) {
      this.logger.error('Error during graceful shutdown', { error: error instanceof Error ? error.message : 'Unknown error' });
      process.exit(1);
    }
  }
}

