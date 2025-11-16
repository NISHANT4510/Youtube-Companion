import mongoose, { Document, Schema } from 'mongoose';

export interface IEventLog extends Document {
  userId: string;
  eventType: string;
  resource: string;
  action: string;
  details: Record<string, any>;
  timestamp: Date;
}

const eventLogSchema = new Schema<IEventLog>(
  {
    userId: { type: String, required: true, index: true },
    eventType: { type: String, required: true, enum: ['VIEW', 'CREATE', 'UPDATE', 'DELETE', 'COMMENT', 'REPLY', 'AUTH'] },
    resource: { type: String, required: true, enum: ['VIDEO', 'COMMENT', 'NOTE', 'USER'] },
    action: { type: String, required: true },
    details: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const EventLog = mongoose.model<IEventLog>('EventLog', eventLogSchema);
