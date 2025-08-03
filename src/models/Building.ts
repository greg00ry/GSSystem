import mongoose, { Schema, Document, models, model } from 'mongoose';

export interface IBuilding extends Document {
  name: string;
  address: string;
}

const BuildingSchema = new Schema<IBuilding>({
  name: { type: String, required: true, unique: true },
  address: { type: String, required: true },
});

export default models.Building || model<IBuilding>('Building', BuildingSchema);
