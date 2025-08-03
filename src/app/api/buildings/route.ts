import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Building from '@/models/Building';

export async function GET() {
  await dbConnect();
  const buildings = await Building.find();
  return NextResponse.json(buildings);
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const { name, address } = await req.json();
  if (!name || !address) {
    return NextResponse.json({ error: 'Brak nazwy lub adresu budynku' }, { status: 400 });
  }
  const building = await Building.create({ name, address });
  return NextResponse.json({ success: true, building });
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const { id, name, address } = await req.json();
  const updated = await Building.findByIdAndUpdate(id, { name, address }, { new: true });
  return NextResponse.json(updated);
}
