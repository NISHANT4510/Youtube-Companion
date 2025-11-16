import mongoose, { Document, Schema } from 'mongoose';

export interface IComment extends Document {
  videoId: string;
  userId: string;
  authorName: string;
  text: string;
  replies: IReply[];
  youtubeId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReply {
  _id?: string;
  userId: string;
  authorName: string;
  text: string;
  youtubeId?: string;
  createdAt?: Date;
}

const replySchema = new Schema<IReply>(
  {
    userId: { type: String, required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
    youtubeId: { type: String },
  },
  { timestamps: true }
);

const commentSchema = new Schema<IComment>(
  {
    videoId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
    youtubeId: { type: String },
    replies: [replySchema],
  },
  { timestamps: true }
);

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
