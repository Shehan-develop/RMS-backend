import dotenv from 'dotenv';
import { Config } from '../types';

// Load environment variables
dotenv.config();

/**
 * Configuration manager following singleton pattern
 * 
 * @class ConfigManager
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private config: Config;

  private constructor() {
    this.config = this.loadConfig();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * Get configuration object
   */
  public getConfig(): Config {
    return this.config;
  }

  /**
   * Load configuration from environment variables
   */
  private loadConfig(): Config {
    const env = process.env;

    return {
      database: {
        uri: env.MONGODB_URI || 'mongodb://localhost:27017/auth-service',
        dbName: env.MONGODB_DB_NAME || 'auth-service',
        options: {
          maxPoolSize: parseInt(env.MONGODB_MAX_POOL_SIZE || '10', 10),
          serverSelectionTimeoutMS: parseInt(env.MONGODB_SERVER_SELECTION_TIMEOUT || '5000', 10),
          socketTimeoutMS: parseInt(env.MONGODB_SOCKET_TIMEOUT || '45000', 10)
        }
      },
      redis: {
        host: env.REDIS_HOST || 'localhost',
        port: parseInt(env.REDIS_PORT || '6379', 10),
        password: env.REDIS_PASSWORD,
        db: parseInt(env.REDIS_DB || '0', 10)
      },
      firebase: {
        projectId: env.FIREBASE_PROJECT_ID || '',
        privateKey: env.FIREBASE_PRIVATE_KEY || '',
        clientEmail: env.FIREBASE_CLIENT_EMAIL || ''
      },
      mailjet: {
        apiKey: env.MAILJET_API_KEY || '',
        apiSecret: env.MAILJET_API_SECRET || '',
        fromEmail: env.MAILJET_FROM_EMAIL || 'noreply@example.com'
      },
      server: {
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
      },
      jwt: {
        secret: env.JWT_SECRET || 'your-jwt-secret',
        expiresIn: env.JWT_EXPIRES_IN || '15m',
        refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN || '7d'
      }
    };
  }

  /**
   * Validate configuration
   */
  public validateConfig(): void {
    const requiredFields = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_CLIENT_EMAIL',
      'MAILJET_API_KEY',
      'MAILJET_API_SECRET',
      'JWT_SECRET'
    ];

    const missingFields = requiredFields.filter(field => !process.env[field]);

    if (missingFields.length > 0) {
      throw new Error(`Missing required environment variables: ${missingFields.join(', ')}`);
    }
  }
}

// Export singleton instance
export const configManager = ConfigManager.getInstance();
export const config = configManager.getConfig();

