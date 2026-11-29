import { Schema, model, Document } from 'mongoose';

export interface ITicket extends Document {
  ticketCode: string;
  customerName: string;
  subject: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedTo: string;
  createdAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    ticketCode: { type: String, required: true },
    customerName: { type: String, required: true },
    subject: { type: String, required: true },
    description: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved'],
      default: 'Open',
    },
    assignedTo: { type: String, default: 'Bộ phận Kỹ thuật' },
  },
  { timestamps: true }
);

export const TicketModel = model<ITicket>('Ticket', ticketSchema);