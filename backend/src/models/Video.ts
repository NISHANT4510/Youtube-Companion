import mongoose, { Document, Schema } from 'mongoose';

export interface IVideo extends Document {
  userId: string;
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const videoSchema = new Schema<IVideo>(
  {
    userId: { type: String, required: true, index: true },
    videoId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: String,
    thumbnail: String,
    viewCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    publishedAt: Date,
  },
  { timestamps: true }
);

export const Video = mongoose.model<IVideo>('Video', videoSchema);
