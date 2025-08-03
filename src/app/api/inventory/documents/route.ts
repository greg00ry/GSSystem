import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryDocument from '@/models/InventoryDocument';
import InventoryItem from '@/models/InventoryItem';

// GET: lista dokumentów
export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  let filter: any = {};
  if (type) filter.type = type;
  const docs = await InventoryDocument.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(docs);
}

// POST: generowanie nowego dokumentu (PZ, WZ, M+, M-)
export async function POST(req: NextRequest) {
  await dbConnect();
  const data = await req.json();
  try {
    // Generowanie numeru dokumentu
    const today = new Date();
    const yyyymmdd = today.toISOString().slice(0,10).replace(/-/g, '');
    let prefix = data.type === 'IN' ? 'PZ' : data.type === 'OUT' ? 'WZ' : data.type === 'M+' ? 'MPLUS' : data.type === 'M-' ? 'MMINUS' : 'RW';
    const count = await InventoryDocument.countDocuments({
      type: data.type,
      createdAt: {
        $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      }
    });
    const documentNumber = `${prefix}-${yyyymmdd}-${String(count + 1).padStart(4, '0')}`;
    // Tworzenie dokumentu RW z powiązaniem
    const doc = await InventoryDocument.create({
      ...data,
      documentNumber,
      status: 'draft',
      serviceProtocolId: data.serviceProtocolId || undefined,
    });
    return NextResponse.json(doc, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Błąd generowania dokumentu', details: error?.message || error }, { status: 500 });
  }
}

// DELETE: usuwanie dokumentu magazynowego (tylko draft)
export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id, userId } = await req.json();
  // TODO: sprawdzenie uprawnień admin/manager
  try {
    const doc = await InventoryDocument.findById(id);
    if (!doc) return NextResponse.json({ error: 'Dokument nie istnieje' }, { status: 404 });
    if (doc.status !== 'draft') return NextResponse.json({ error: 'Można usunąć tylko dokument w statusie draft' }, { status: 400 });
    await InventoryDocument.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Błąd usuwania dokumentu', details: error?.message || error }, { status: 500 });
  }
}

// PATCH: księgowanie dokumentu magazynowego
export async function PATCH(req: NextRequest) {
  await dbConnect();
  const { id, userId } = await req.json();
  // TODO: sprawdzenie uprawnień admin/manager
  try {
    const doc = await InventoryDocument.findById(id);
    if (!doc) return NextResponse.json({ error: 'Dokument nie istnieje' }, { status: 404 });
    if (doc.status === 'posted') return NextResponse.json({ error: 'Dokument już zaksięgowany' }, { status: 400 });
    // Aktualizuj stany magazynowe dla każdej pozycji
    for (const it of doc.items) {
      const item = await InventoryItem.findById(it.itemId);
      if (!item) continue;
      if (doc.type === 'IN' || doc.type === 'M+') {
        item.quantity += it.quantity;
      } else if (doc.type === 'OUT' || doc.type === 'M-') {
        item.quantity -= it.quantity;
      }
      await item.save();
    }
    doc.status = 'posted';
    await doc.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Błąd księgowania', details: error?.message || error }, { status: 500 });
  }
}
