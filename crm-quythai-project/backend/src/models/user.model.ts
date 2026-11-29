import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'MANAGER' | 'SALE';
  createdAt: Date;
}

const userSchema = new Schema<IUser>({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'MANAGER', 'SALE'], default: 'SALE' },
}, { timestamps: true });

export const UserModel = model<IUser>('User', userSchema);