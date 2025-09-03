/**
 * Generic repository interface for data access operations
 * 
 * @template T - The entity type
 * @template ID - The ID type (defaults to string)
 */
export interface IRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  findByEmail(email: string): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: ID, data: Partial<T>): Promise<T>;
  delete(id: ID): Promise<boolean>;
  findAll(filter?: Partial<T>): Promise<T[]>;
  findOne(filter: Partial<T>): Promise<T | null>;
  exists(filter: Partial<T>): Promise<boolean>;
}

import { User } from '../../types';
import { Session } from '../../types';

/**
 * User repository interface with user-specific operations
 */
export interface IUserRepository extends IRepository<User, string> {
  findByEmail(email: string): Promise<User | null>;
  updateStatus(id: string, status: string): Promise<User>;
  updateRoles(id: string, roles: string[]): Promise<User>;
  findUsersByRole(role: string): Promise<User[]>;
}

/**
 * Session repository interface for session management
 */
export interface ISessionRepository extends IRepository<Session, string> {
  findByUserId(userId: string): Promise<Session[]>;
  findByRefreshToken(refreshToken: string): Promise<Session | null>;
  deleteByUserId(userId: string): Promise<boolean>;
  deleteExpiredSessions(): Promise<number>;
}
