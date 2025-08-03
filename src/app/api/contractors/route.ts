import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Contractor from '@/models/Contractor';

export async function GET(req: NextRequest) {
  await dbConnect();
  const url = new URL(req.url!);
  const nip = url.searchParams.get('nip');
  let contractors;
  if (nip) {
    contractors = await Contractor.find({ nip: { $regex: nip, $options: 'i' } }).lean();
  } else {
    contractors = await Contractor.find({}).sort({ name: 1 }).lean();
  }
  return NextResponse.json(contractors);
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const data = await req.json();
  if (!data.name || !data.nip) {
    return NextResponse.json({ error: 'Nazwa i NIP są wymagane' }, { status: 400 });
  }
  // Unikalność NIP
  const exists = await Contractor.findOne({ nip: data.nip });
  if (exists) {
    return NextResponse.json({ error: 'Kontrahent o tym NIP już istnieje' }, { status: 409 });
  }
  const contractor = await Contractor.create(data);
  return NextResponse.json(contractor, { status: 201 });
}
