import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryItem, { InventoryMovement } from '@/models/InventoryItem';

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const location = searchParams.get('location');
  const lowStock = searchParams.get('lowStock');
  const search = searchParams.get('search');
  
  let filter: any = {};
  
  if (category) filter.category = category;
  if (location) filter.location = location;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  let items = await InventoryItem.find(filter).sort({ name: 1 });
  
  if (lowStock === 'true') {
    items = items.filter(item => item.quantity <= item.minQuantity);
  }
  
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const data = await req.json();

  // Usuwam specjalny przypadek dla '-- wybierz indeks --'

  // Sprawdź czy kod już istnieje
  const existingItem = await InventoryItem.findOne({ code: data.code });
  if (existingItem) {
    return NextResponse.json({ error: 'Kod produktu już istnieje' }, { status: 400 });
  }

  const newItem = await InventoryItem.create(data);

  // Zapisz ruch magazynowy
  if (data.quantity > 0) {
    await InventoryMovement.create({
      itemId: newItem._id.toString(),
      type: 'IN',
      quantity: data.quantity,
      toLocation: data.location,
      reason: 'Dodanie nowej pozycji',
      userId: data.userId || 'system'
    });
  }

  return NextResponse.json(newItem, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  await dbConnect();
  const { id } = await req.json();
  await InventoryItem.findByIdAndDelete(id);
  await InventoryMovement.deleteMany({ itemId: id });
  return NextResponse.json({ success: true });
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const { id, ...update } = await req.json();
  
  const oldItem = await InventoryItem.findById(id);
  if (!oldItem) {
    return NextResponse.json({ error: 'Pozycja nie znaleziona' }, { status: 404 });
  }
  
  const updatedItem = await InventoryItem.findByIdAndUpdate(id, update, { new: true });
  
  // Jeśli zmieniono ilość, zapisz ruch magazynowy
  if (oldItem.quantity !== update.quantity) {
    const diff = update.quantity - oldItem.quantity;
    await InventoryMovement.create({
      itemId: id,
      type: diff > 0 ? 'IN' : 'OUT',
      quantity: Math.abs(diff),
      toLocation: diff > 0 ? update.location : undefined,
      fromLocation: diff < 0 ? update.location : undefined,
      reason: 'Korekta stanu',
      userId: update.userId || 'system'
    });
  }
  
  return NextResponse.json(updatedItem);
}
