import mongoose, { Document, Schema } from 'mongoose';
import { Session as SessionType } from '../../types';

export interface SessionDocument extends Document, Omit<SessionType, 'id'> {
  id: string;
  __v?: number;
}

const sessionSchema = new Schema<SessionDocument>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  refreshToken: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true,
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

// Indexes for performance
sessionSchema.index({ userId: 1, expiresAt: 1 });
sessionSchema.index({ refreshToken: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

export const SessionModel = mongoose.model<SessionDocument>('Session', sessionSchema);

