import mongoose, { Schema, Document, models, model, Types } from 'mongoose';

export interface IPrzeglad extends Document {
  type: string;
  date: string;
  inspector: string;
  location: string;
  notes: string;
  points: string[];
  images: string[];
  serviceRequestId?: Types.ObjectId; // Dodane pole powiązania ze zgłoszeniem
}

const PrzegladSchema = new Schema<IPrzeglad>({
  type: { type: String, required: true },
  date: { type: String, required: true },
  inspector: { type: String, required: true },
  location: { type: String, required: true },
  notes: { type: String },
  points: [{ type: String }],
  images: [{ type: String }],
  serviceRequestId: { type: Schema.Types.ObjectId, ref: 'ServiceRequest' }, // Dodane pole
});

export default models.Przeglad || model<IPrzeglad>('Przeglad', PrzegladSchema);
