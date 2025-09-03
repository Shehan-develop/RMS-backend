import mongoose from 'mongoose';
import { UserModel, UserDocument } from '../../domain/entities/user.entity';
import { IUserRepository } from '../../domain/interfaces/repository.interface';
import { User, UserRole, AuthStatus } from '../../types';
import { NotFoundError, ConflictError } from '../../domain/errors/base.error';

/**
 * User repository implementation
 * 
 * @class UserRepository
 * @implements {IUserRepository}
 */
export class UserRepository implements IUserRepository {
  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
      }

      const user = await UserModel.findById(id).lean().exec();
      return user ? this.mapDocumentToUser(user) : null;
    } catch (error) {
      throw new Error(`Failed to find user by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    try {
      const user = await UserModel.findOne({ email: email.toLowerCase() }).lean().exec();
      return user ? this.mapDocumentToUser(user) : null;
    } catch (error) {
      throw new Error(`Failed to find user by email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create new user
   */
  async create(data: Partial<User>): Promise<User> {
    try {
      // Check if user already exists
      const existingUser = await this.findByEmail(data.email!);
      if (existingUser) {
        throw new ConflictError('User with this email already exists');
      }

      const userData = {
        ...data,
        email: data.email!.toLowerCase(),
        status: data.status || 'pending',
        roles: data.roles || ['user'],
        emailVerified: data.emailVerified || false
      };

      const user = await UserModel.create(userData);
      return this.mapDocumentToUser(user.toObject());
    } catch (error) {
      if (error instanceof ConflictError) {
        throw error;
      }
      throw new Error(`Failed to create user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update user
   */
  async update(id: string, data: Partial<User>): Promise<User> {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new NotFoundError('Invalid user ID');
      }

      const user = await UserModel.findByIdAndUpdate(
        id,
        { ...data, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean().exec();

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return this.mapDocumentToUser(user);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Failed to update user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete user
   */
  async delete(id: string): Promise<boolean> {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return false;
      }

      const result = await UserModel.findByIdAndDelete(id).exec();
      return !!result;
    } catch (error) {
      throw new Error(`Failed to delete user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find all users with optional filter
   */
  async findAll(filter?: Partial<User>): Promise<User[]> {
    try {
      const users = await UserModel.find(filter || {}).lean().exec();
      return users.map(user => this.mapDocumentToUser(user));
    } catch (error) {
      throw new Error(`Failed to find users: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find one user with filter
   */
  async findOne(filter: Partial<User>): Promise<User | null> {
    try {
      const user = await UserModel.findOne(filter).lean().exec();
      return user ? this.mapDocumentToUser(user) : null;
    } catch (error) {
      throw new Error(`Failed to find user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if user exists
   */
  async exists(filter: Partial<User>): Promise<boolean> {
    try {
      const count = await UserModel.countDocuments(filter).exec();
      return count > 0;
    } catch (error) {
      throw new Error(`Failed to check user existence: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update user status
   */
  async updateStatus(id: string, status: string): Promise<User> {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new NotFoundError('Invalid user ID');
      }

      const user = await UserModel.findByIdAndUpdate(
        id,
        { status: status as AuthStatus, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean().exec();

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return this.mapDocumentToUser(user);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Failed to update user status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update user roles
   */
  async updateRoles(id: string, roles: string[]): Promise<User> {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new NotFoundError('Invalid user ID');
      }

      const user = await UserModel.findByIdAndUpdate(
        id,
        { roles: roles as UserRole[], updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean().exec();

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return this.mapDocumentToUser(user);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Failed to update user roles: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find users by role
   */
  async findUsersByRole(role: string): Promise<User[]> {
    try {
      const users = await UserModel.find({ roles: role }).lean().exec();
      return users.map(user => this.mapDocumentToUser(user));
    } catch (error) {
      throw new Error(`Failed to find users by role: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Map document to User interface
   */
  private mapDocumentToUser(doc: any): User {
    return {
      id: doc._id.toString(),
      email: doc.email,
      fullName: doc.fullName,
      emailVerified: doc.emailVerified,
      roles: doc.roles,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    };
  }
}

