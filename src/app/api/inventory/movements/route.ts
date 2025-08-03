import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryItem, { InventoryMovement } from '@/models/InventoryItem';

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get('itemId');
  const type = searchParams.get('type');
  const limit = parseInt(searchParams.get('limit') || '50');
  
  let filter: any = {};
  if (itemId) filter.itemId = itemId;
  if (type) filter.type = type;
  
  try {
    const movements = await InventoryMovement.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    
    return NextResponse.json(movements);
  } catch (error) {
    return NextResponse.json({ error: 'Błąd pobierania ruchów' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const data = await req.json();

  try {
    // Znajdź pozycję magazynową
    const item = await InventoryItem.findById(data.itemId).lean();
    if (!item) {
      return NextResponse.json({ error: 'Pozycja nie znaleziona' }, { status: 404 });
    }
    // Generowanie numeru dokumentu wg typu
    let documentNumber = data.documentNumber;
    let prefix = '';
    if (data.type === 'IN') prefix = 'PZ';
    else if (data.type === 'OUT') prefix = 'WZ';
    else if (data.type === 'M+') prefix = 'MPLUS';
    else if (data.type === 'M-') prefix = 'MMINUS';
    if (prefix) {
      const today = new Date();
      const yyyymmdd = today.toISOString().slice(0,10).replace(/-/g, '');
      // Zlicz ile dokumentów danego typu już jest dziś
      const count = await InventoryMovement.countDocuments({
        type: data.type,
        createdAt: {
          $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
          $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
        }
      });
      documentNumber = `${prefix}-${yyyymmdd}-${String(count + 1).padStart(4, '0')}`;
    }
    // Zapisz dokument jako draft, nie zmieniaj stanu magazynowego
    const movement = new InventoryMovement({ ...data, status: 'draft', documentNumber }); // zawsze status draft
    await movement.save();
    return NextResponse.json(movement, { status: 201 });
  } catch (error) {
    console.error('Błąd zapisywania ruchu:', error);
    return NextResponse.json({ error: 'Błąd zapisywania ruchu', details: error?.message || error }, { status: 500 });
  }
}

// PATCH: księgowanie dokumentu (tylko admin)
export async function PATCH(req: NextRequest) {
  await dbConnect();
  const { id, userId } = await req.json();
  // TODO: sprawdzenie uprawnień admina lub managera na podstawie userId lub roli
  // Przykład uproszczony:
  if (userId !== 'admin' && userId !== 'manager') {
    return NextResponse.json({ error: 'Brak uprawnień' }, { status: 403 });
  }
  try {
    const movement = await InventoryMovement.findById(id).exec();
    if (!movement) return NextResponse.json({ error: 'Dokument nie istnieje' }, { status: 404 });
    if (movement.status === 'posted') return NextResponse.json({ error: 'Dokument już zaksięgowany' }, { status: 400 });
    // Aktualizuj stan magazynowy
    const item = await InventoryItem.findById(movement.itemId).exec();
    if (!item) return NextResponse.json({ error: 'Pozycja nie znaleziona' }, { status: 404 });
    let newQuantity = item.quantity;
    if (movement.type === 'IN') newQuantity += movement.quantity;
    if (movement.type === 'OUT') newQuantity -= movement.quantity;
    await InventoryItem.findByIdAndUpdate(item._id, { quantity: newQuantity }).exec();
    movement.status = 'posted';
    await movement.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Błąd księgowania' }, { status: 500 });
  }
}

// DELETE: usuwanie tylko draftów (tylko admin)
export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id, userId } = await req.json();
  // TODO: sprawdzenie uprawnień admina lub managera na podstawie userId lub roli
  // Przykład uproszczony:
  if (userId !== 'admin' && userId !== 'manager') {
    return NextResponse.json({ error: 'Brak uprawnień' }, { status: 403 });
  }
  try {
    const movement = await InventoryMovement.findById(id).exec();
    if (!movement) return NextResponse.json({ error: 'Dokument nie istnieje' }, { status: 404 });
    if (movement.status !== 'draft') return NextResponse.json({ error: 'Można usunąć tylko dokument w statusie draft' }, { status: 400 });
    await InventoryMovement.findByIdAndDelete(id).exec();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Błąd usuwania dokumentu' }, { status: 500 });
  }
}
