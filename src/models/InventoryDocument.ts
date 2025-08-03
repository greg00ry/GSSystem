import mongoose, { Schema, Document, model, models, Types } from 'mongoose';

export interface IInventoryDocumentItem {
  itemId: string;
  name: string;
  code: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  netto: number;
  vat: number;
  brutto: number;
}

export interface IInventoryDocument extends Document {
  type: 'IN' | 'OUT' | 'M+' | 'M-';
  documentNumber: string;
  status: 'draft' | 'posted';
  warehouseId: string;
  contractorId?: string;
  items: IInventoryDocumentItem[];
  reason?: string;
  userId: string;
  relatedDocumentType?: string; // Dodane pole
  relatedDocumentNumber?: string; // Dodane pole
  paymentMethod?: string; // Dodane pole
  serviceProtocolId?: Types.ObjectId; // Dodane pole powiązania z protokołem
  createdAt: Date;
  updatedAt: Date;
}

const InventoryDocumentItemSchema = new Schema<IInventoryDocumentItem>({
  itemId: { type: String, required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  vatRate: { type: Number, required: true },
  netto: { type: Number, required: true },
  vat: { type: Number, required: true },
  brutto: { type: Number, required: true },
});

const InventoryDocumentSchema = new Schema<IInventoryDocument>({
  type: { type: String, enum: ['IN', 'OUT', 'M+', 'M-'], required: true },
  documentNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['draft', 'posted'], default: 'draft' },
  warehouseId: { type: String, required: true },
  contractorId: { type: String },
  items: { type: [InventoryDocumentItemSchema], required: true },
  reason: { type: String },
  userId: { type: String, required: true },
  relatedDocumentType: { type: String }, // Dodane pole
  relatedDocumentNumber: { type: String }, // Dodane pole
  paymentMethod: { type: String }, // Dodane pole
  serviceProtocolId: { type: Schema.Types.ObjectId, ref: 'Przeglad' }, // Dodane pole
}, { timestamps: true });

delete mongoose.models.InventoryDocument;
export default models.InventoryDocument || model<IInventoryDocument>('InventoryDocument', InventoryDocumentSchema);
