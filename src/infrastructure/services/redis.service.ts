import { createClient, RedisClientType } from 'redis';
import { config } from '../../config';
import { ILoggerService } from '../../domain/interfaces/service.interface';
import { ICacheService } from '../../domain/interfaces/service.interface';

/**
 * Redis service implementation
 * 
 * @class RedisService
 * @implements {ICacheService}
 */
export class RedisService implements ICacheService {
  private client: RedisClientType;
  private isConnected = false;
  private logger: ILoggerService;

  constructor(logger: ILoggerService) {
    this.logger = logger;
    this.client = createClient({
      socket: {
        host: config.redis.host,
        port: config.redis.port
      },
      password: config.redis.password,
      database: config.redis.db
    });

    this.setupEventHandlers();
  }

  /**
   * Setup Redis event handlers
   */
  private setupEventHandlers(): void {
    this.client.on('connect', () => {
      this.logger.info('Redis client connected');
      this.isConnected = true;
    });

    this.client.on('ready', () => {
      this.logger.info('Redis client ready');
    });

    this.client.on('error', (error) => {
      this.logger.error('Redis client error', { error: error.message });
      this.isConnected = false;
    });

    this.client.on('end', () => {
      this.logger.warn('Redis client disconnected');
      this.isConnected = false;
    });

    this.client.on('reconnecting', () => {
      this.logger.info('Redis client reconnecting...');
    });
  }

  /**
   * Connect to Redis
   */
  public async connect(): Promise<void> {
    if (this.isConnected) {
      return;
    }

    try {
      await this.client.connect();
      this.logger.info('Redis connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to Redis', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await this.client.quit();
      this.logger.info('Redis disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting from Redis', { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Get value by key
   */
  public async get(key: string): Promise<string | null> {
    try {
      if (!this.isConnected) {
        throw new Error('Redis not connected');
      }
      return await this.client.get(key);
    } catch (error) {
      this.logger.error('Redis get error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Set key-value pair
   */
  public async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (!this.isConnected) {
        throw new Error('Redis not connected');
      }
      
      if (ttl) {
        await this.client.setEx(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (error) {
      this.logger.error('Redis set error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Set key-value pair with expiration
   */
  public async setex(key: string, ttl: number, value: string): Promise<void> {
    try {
      if (!this.isConnected) {
        throw new Error('Redis not connected');
      }
      await this.client.setEx(key, ttl, value);
    } catch (error) {
      this.logger.error('Redis setex error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Delete key
   */
  public async del(key: string): Promise<void> {
    try {
      if (!this.isConnected) {
        throw new Error('Redis not connected');
      }
      await this.client.del(key);
    } catch (error) {
      this.logger.error('Redis del error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Check if key exists
   */
  public async exists(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) {
        throw new Error('Redis not connected');
      }
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error('Redis exists error', { key, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  /**
   * Get Redis health status
   */
  public async getHealthStatus(): Promise<'healthy' | 'unhealthy'> {
    try {
      if (!this.isConnected) {
        return 'unhealthy';
      }

      // Ping Redis
      await this.client.ping();
      return 'healthy';
    } catch (error) {
      this.logger.error('Redis health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
      return 'unhealthy';
    }
  }

  /**
   * Check if Redis is connected
   */
  public isRedisConnected(): boolean {
    return this.isConnected;
  }
}

