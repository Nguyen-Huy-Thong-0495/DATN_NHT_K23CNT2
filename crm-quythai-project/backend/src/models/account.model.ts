import { Schema, model, Document } from 'mongoose';

export interface IAccount extends Document {
  customerName: string;
  companyName?: string;
  taxCode?: string;
  phone?: string;
  email?: string;
  contractTitle: string;
  contractValue: number;
  status: 'Active' | 'Maintenance' | 'Expired';
  signedDate: Date;
}

const accountSchema = new Schema<IAccount>(
  {
    customerName: { type: String, required: true },
    companyName: { type: String, default: '' },
    taxCode: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    contractTitle: { type: String, required: true },
    contractValue: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['Active', 'Maintenance', 'Expired'],
      default: 'Active',
    },
    signedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const AccountModel = model<IAccount>('Account', accountSchema);