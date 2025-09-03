// Common types used across the application
export type UserRole = 'user' | 'admin' | 'driver' | 'manager';
export type AuthStatus = 'pending' | 'active' | 'suspended' | 'deleted';
export type AuthProvider = 'firebase' | 'google' | 'facebook';

// HTTP request/response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// User-related types
export interface User {
  readonly id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  roles: UserRole[];
  status: AuthStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  preferences?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// Authentication types
export interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
}

// Session types
export interface Session {
  sessionId: string;
  userId: string;
  refreshToken: string;
  expiresAt: Date;
  createdAt: Date;
}

// Configuration types
export interface DatabaseConfig {
  uri: string;
  dbName: string;
  options?: {
    maxPoolSize?: number;
    serverSelectionTimeoutMS?: number;
    socketTimeoutMS?: number;
  };
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
}

export interface FirebaseConfig {
  projectId: string;
  privateKey: string;
  clientEmail: string;
}

export interface MailjetConfig {
  apiKey: string;
  apiSecret: string;
  fromEmail: string;
}

export interface ServerConfig {
  port: number;
  cors: {
    origin: string[];
    credentials: boolean;
  };
  swagger: {
    title: string;
    version: string;
    description: string;
  };
}

export interface Config {
  database: DatabaseConfig;
  redis: RedisConfig;
  firebase: FirebaseConfig;
  mailjet: MailjetConfig;
  server: ServerConfig;
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
}

