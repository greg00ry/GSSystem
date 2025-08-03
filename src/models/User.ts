import mongoose, { Schema, Document, models, model } from 'mongoose';

export interface IUser extends Document {
  username: string;
  password: string;
  role: 'administrator' | 'user' | 'manager';
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['administrator', 'user', 'manager'], required: true },
});

export default models.User || model<IUser>('User', UserSchema);
