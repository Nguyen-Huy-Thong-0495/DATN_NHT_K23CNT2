import { Schema, model, Document } from 'mongoose';

export interface IDeal extends Document {
  title: string;
  customerName: string;
  value: number;
  stage: 'New' | 'Negotiation' | 'Won' | 'Lost';
  expectedCloseDate?: Date;
  createdAt: Date;
}

const dealSchema = new Schema<IDeal>({
  title: { type: String, required: true },
  customerName: { type: String, required: true },
  value: { type: Number, required: true, default: 0 },
  stage: {
    type: String,
    enum: ['New', 'Negotiation', 'Won', 'Lost'],
    default: 'New',
  },
  expectedCloseDate: { type: Date },
}, { timestamps: true });

export const DealModel = model<IDeal>('Deal', dealSchema);