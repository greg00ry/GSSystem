import mongoose, { Schema, Document, models, model, Types } from 'mongoose';

export interface IServiceRequest extends Document {
  title: string;
  description: string;
  building: string;
  priority: 'low' | 'medium' | 'high';
  status: 'new' | 'in_progress' | 'done' | 'closed';
  createdAt: Date;
  technicianId?: Types.ObjectId; // Powiązanie z technikiem
  serviceProtocolId?: Types.ObjectId; // Powiązanie z protokołem
  rwDocumentId?: Types.ObjectId; // Powiązanie z dokumentem RW
  realizationDate?: Date; // Data realizacji
  attachments?: string[]; // Załączniki
  startDate?: Date;
  endDate?: Date;
  materials?: Array<{ itemId: Types.ObjectId; quantity: number }>;
}

const ServiceRequestSchema = new Schema<IServiceRequest>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  building: { type: String, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['new', 'in_progress', 'done', 'closed'], default: 'new' },
  createdAt: { type: Date, default: Date.now },
  technicianId: { type: Schema.Types.ObjectId, ref: 'User' },
  serviceProtocolId: { type: Schema.Types.ObjectId, ref: 'Przeglad' },
  rwDocumentId: { type: Schema.Types.ObjectId, ref: 'InventoryDocument' },
  realizationDate: { type: Date },
  attachments: [{ type: String }],
  startDate: { type: Date },
  endDate: { type: Date },
  materials: [{
    itemId: { type: Schema.Types.ObjectId, ref: 'InventoryItem' },
    quantity: { type: Number, required: true }
  }],
});

export default models.ServiceRequest || model<IServiceRequest>('ServiceRequest', ServiceRequestSchema);
