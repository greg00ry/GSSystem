import mongoose, { Schema, Document, models, model } from 'mongoose';

export interface IInventoryItem extends Document {
  name: string;
  quantity: number;
  location?: string;
  category?: string;
  code: string;
  unitPrice: number;
  totalValue: number;
  vatRate?: number; // Dodane pole VAT
  supplier?: string;
  expiryDate?: Date;
  minQuantity?: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  warehouseId?: string; // Dodane pole warehouseId
}

export interface IInventoryMovement extends Document {
  itemId: string;
  type: 'IN' | 'OUT' | 'TRANSFER' | 'INVENTORY';
  quantity: number;
  fromLocation?: string;
  toLocation?: string;
  reason: string;
  documentNumber?: string;
  serviceRequestId?: string;
  userId: string;
  status: 'draft' | 'posted'; // Dodane pole status
  createdAt: Date;
}

const InventoryItemSchema = new Schema<IInventoryItem>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  location: { type: String, required: false, default: undefined },
  category: { type: String, required: false, default: undefined },
  code: { type: String, required: true, unique: true },
  unitPrice: { type: Number, required: true, default: 0 },
  totalValue: { type: Number, required: true, default: 0 },
  vatRate: { type: Number, required: false, default: 23 }, // Domyślnie 23%
  supplier: { type: String, required: false, default: undefined },
  expiryDate: { type: Date },
  minQuantity: { type: Number, required: false, default: undefined },
  description: { type: String },
  warehouseId: { type: String, required: false }, // Poprawka: string, nie ObjectId
}, { timestamps: true });

const InventoryMovementSchema = new Schema<IInventoryMovement>({
  itemId: { type: String, required: true },
  type: { type: String, enum: ['IN', 'OUT', 'TRANSFER', 'INVENTORY'], required: true },
  quantity: { type: Number, required: true },
  fromLocation: { type: String },
  toLocation: { type: String },
  reason: { type: String, required: true },
  documentNumber: { type: String },
  serviceRequestId: { type: String },
  userId: { type: String, required: true },
  status: { type: String, enum: ['draft', 'posted'], default: 'draft' }, // Dodane pole status
}, { timestamps: true });

// Middleware do automatycznego obliczania totalValue
InventoryItemSchema.pre('save', function(this: any, next) {
  this.totalValue = this.quantity * this.unitPrice;
  next();
});

// Wymuszenie nadpisania modelu jeśli istnieje (fix dla cache Mongoose)
delete mongoose.models.InventoryMovement;
export const InventoryMovement = models.InventoryMovement || model<IInventoryMovement>('InventoryMovement', InventoryMovementSchema);
export default models.InventoryItem || model<IInventoryItem>('InventoryItem', InventoryItemSchema);
