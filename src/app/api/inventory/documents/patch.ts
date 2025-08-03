import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryDocument from '@/models/InventoryDocument';
import InventoryItem from '@/models/InventoryItem';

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
