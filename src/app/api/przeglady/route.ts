import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Przeglad from '@/models/Przeglad';

export async function POST(req: NextRequest) {
  await dbConnect();
  const body = await req.json();
  // Jeśli przekazano serviceRequestId, ustaw powiązanie
  const przeglad = await (new Przeglad({
    ...body,
    serviceRequestId: body.serviceRequestId || undefined,
  })).save();
  return NextResponse.json(przeglad);
}

export async function GET() {
  await dbConnect();
  const przeglady = await Przeglad.find({}).exec();
  return NextResponse.json(przeglady);
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const { id, ...update } = await req.json();
  const przeglad = await Przeglad.findByIdAndUpdate(id, update, { new: true });
  if (!przeglad) return NextResponse.json({ error: 'Nie znaleziono przeglądu' }, { status: 404 });
  return NextResponse.json(przeglad);
}

export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id } = await req.json();
  const result = await Przeglad.findByIdAndDelete(id);
  if (!result) return NextResponse.json({ error: 'Nie znaleziono przeglądu' }, { status: 404 });
  return NextResponse.json({ success: true });
}
