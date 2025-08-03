import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Warehouse from '@/models/Warehouse';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  await dbConnect();
  const warehouses = await Warehouse.find({}).sort({ name: 1 }).lean();
  return NextResponse.json(warehouses);
}

export async function POST(req: NextRequest) {
  await dbConnect();
  // Sprawdź autoryzację
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Brak autoryzacji' }, { status: 401 });
  }
  const token = authHeader.replace('Bearer ', '');
  const user = verifyToken(token);
  if (!user || user.role !== 'administrator') {
    return NextResponse.json({ error: 'Brak uprawnień' }, { status: 403 });
  }
  const data = await req.json();
  if (!data.name || !data.location) {
    return NextResponse.json({ error: 'Nazwa i lokalizacja są wymagane' }, { status: 400 });
  }
  const warehouse = await (Warehouse as any).create(data);
  return NextResponse.json(warehouse, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id } = await req.json();
  await (Warehouse as any).findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const { id, ...update } = await req.json();
  const warehouse = await (Warehouse as any).findByIdAndUpdate(id, update, { new: true });
  return NextResponse.json(warehouse);
}
