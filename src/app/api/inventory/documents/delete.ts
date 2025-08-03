import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryDocument from '@/models/InventoryDocument';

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
