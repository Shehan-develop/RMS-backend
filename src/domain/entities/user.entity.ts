import mongoose, { Document, Schema } from 'mongoose';
import { User as UserType, UserRole, AuthStatus } from '../../types';

export interface UserDocument extends Document, Omit<UserType, 'id'> {
  id: string;
  __v?: number;
}

const userSchema = new Schema<UserDocument>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  emailVerified: {
    type: Boolean,
    default: false,
    index: true
  },
  roles: [{
    type: String,
    enum: ['user', 'admin', 'driver', 'manager'],
    default: ['user'],
    index: true
  }],
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'deleted'],
    default: 'pending',
    index: true
  }
}, {
  timestamps: true,
  toJSON: {
    transform: (doc, ret: any) => {
      ret.id = ret._id?.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Compound indexes for common queries
userSchema.index({ email: 1, emailVerified: 1 });
userSchema.index({ roles: 1, status: 1 });
userSchema.index({ status: 1, createdAt: 1 });

export const UserModel = mongoose.model<UserDocument>('User', userSchema);

