import mongoose, { Document, Schema } from 'mongoose';

export interface INote extends Document {
  videoId: string;
  userId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    videoId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export const Note = mongoose.model<INote>('Note', noteSchema);
