import { Schema, model, Document } from 'mongoose';

export interface IActivity {
  _id?: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  createdBy: string;
  createdAt: Date;
}

export interface ILead extends Document {
  name: string;
  email?: string;
  phone: string;
  company?: string;
  message?: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
  assignedTo?: string;
  nextFollowUp?: string;
  activities: IActivity[];
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>({
  type: {
    type: String,
    enum: ['Call', 'Email', 'Meeting', 'Note'],
    default: 'Note',
  },
  content: { type: String, required: true },
  createdBy: { type: String, default: 'Quản trị viên' },
  createdAt: { type: Date, default: Date.now },
});

const leadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String, required: true },
    company: { type: String },
    message: { type: String },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Lost'],
      default: 'New',
    },
    assignedTo: { type: String, default: 'Chưa phân công' },
    nextFollowUp: { type: String, default: '' },
    activities: [activitySchema],
  },
  { timestamps: true }
);

export const LeadModel = model<ILead>('Lead', leadSchema);