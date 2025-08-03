import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ServiceRequest from '@/models/ServiceRequest';
import mongoose, { Model } from 'mongoose';

const ServiceRequestModel = ServiceRequest as Model<any>;

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const filter: any = {};
  if (searchParams.get('status')) filter.status = searchParams.get('status');
  if (searchParams.get('technicianId')) filter.technicianId = searchParams.get('technicianId');
  if (searchParams.get('building')) filter.building = searchParams.get('building');
  if (searchParams.get('fromDate') && searchParams.get('toDate')) {
    filter.createdAt = {
      $gte: new Date(searchParams.get('fromDate')!),
      $lte: new Date(searchParams.get('toDate')!)
    };
  }
  const requests = await ServiceRequestModel.find(filter).sort({ createdAt: -1 }).exec();
  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const data = await req.json();
  const newRequest = await ServiceRequestModel.create(data);
  return NextResponse.json(newRequest, { status: 201 });
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const { id, ...update } = await req.json();
  console.log('[DEBUG][PUT] otrzymane dane:', { id, ...update });
  // Walidacja statusu i powiązań
  if (update.status && !['new', 'in_progress', 'done', 'closed'].includes(update.status)) {
    console.error('[DEBUG][PUT] Nieprawidłowy status:', update.status);
    return NextResponse.json({ error: 'Nieprawidłowy status zgłoszenia.' }, { status: 400 });
  }
  // Walidacja powiązań
  if (update.serviceProtocolId && !mongoose.Types.ObjectId.isValid(update.serviceProtocolId)) {
    console.error('[DEBUG][PUT] Nieprawidłowy ID protokołu:', update.serviceProtocolId);
    return NextResponse.json({ error: 'Nieprawidłowy ID protokołu.' }, { status: 400 });
  }
  if (update.rwDocumentId && !mongoose.Types.ObjectId.isValid(update.rwDocumentId)) {
    console.error('[DEBUG][PUT] Nieprawidłowy ID dokumentu RW:', update.rwDocumentId);
    return NextResponse.json({ error: 'Nieprawidłowy ID dokumentu RW.' }, { status: 400 });
  }
  // Konwersja dat
  if (update.startDate) update.startDate = new Date(update.startDate);
  if (update.endDate) update.endDate = new Date(update.endDate);
  // Konwersja materiałów
  if (update.materials && Array.isArray(update.materials)) {
    update.materials = update.materials.map((mat: any) => ({
      itemId: mat.itemId,
      quantity: Number(mat.quantity)
    }));
  }
  try {
    const updatedRequest = await ServiceRequestModel.findByIdAndUpdate(id, update, { new: true }).exec();
    console.log('[DEBUG][PUT] wynik aktualizacji:', updatedRequest);
    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error('[DEBUG][PUT] Błąd aktualizacji:', error);
    return NextResponse.json({ error: 'Błąd aktualizacji', details: error?.message || error }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Brak ID zgłoszenia' }, { status: 400 });
  const deleted = await ServiceRequestModel.findByIdAndDelete(id);
  if (!deleted) return NextResponse.json({ error: 'Nie znaleziono zgłoszenia' }, { status: 404 });
  return NextResponse.json({ success: true });
}
