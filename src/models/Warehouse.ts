import mongoose, { Schema, Document, models, model } from 'mongoose';

export interface IWarehouse extends Document {
  name: string;
  location: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WarehouseSchema = new Schema<IWarehouse>({
  name: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  description: { type: String },
}, { timestamps: true });

export default models.Warehouse || model<IWarehouse>('Warehouse', WarehouseSchema);
