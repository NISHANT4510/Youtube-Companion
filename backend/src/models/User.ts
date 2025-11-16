import mongoose, { Document, Schema } from 'mongoose';

export interface IGoogleTokens {
  access_token?: string;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
  expiry_date?: number;
}

export interface IUser extends Document {
  userId: string;
  displayName?: string;
  google?: IGoogleTokens;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    displayName: String,
    google: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
