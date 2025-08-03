import mongoose, { Schema, Document } from 'mongoose';

export interface IContractor extends Document {
  name: string;
  nip: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

const ContractorSchema = new Schema<IContractor>({
  name: { type: String, required: true },
  nip: { type: String, required: true, unique: true },
  address: String,
  city: String,
  postalCode: String,
  country: String,
});

export default mongoose.models.Contractor || mongoose.model<IContractor>('Contractor', ContractorSchema);
