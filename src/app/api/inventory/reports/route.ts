import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import InventoryItem, { InventoryMovement } from '@/models/InventoryItem';

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const reportType = searchParams.get('type');
  
  try {
    switch (reportType) {
      case 'low-stock':
        return await getLowStockReport();
      case 'expired':
        return await getExpiredItemsReport();
      case 'value':
        return await getInventoryValueReport();
      case 'movement-summary':
        return await getMovementSummaryReport();
      default:
        return NextResponse.json({ error: 'Nieznany typ raportu' }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Błąd generowania raportu' }, { status: 500 });
  }
}

async function getLowStockReport() {
  const items = await InventoryItem.find().lean();
  const lowStockItems = items.filter(item => item.quantity <= item.minQuantity);
  
  return NextResponse.json({
    title: 'Raport niskich stanów magazynowych',
    items: lowStockItems,
    totalItems: lowStockItems.length
  });
}

async function getExpiredItemsReport() {
  const now = new Date();
  const items = await InventoryItem.find({
    expiryDate: { $lte: now }
  }).lean();
  
  return NextResponse.json({
    title: 'Raport produktów po terminie ważności',
    items,
    totalItems: items.length
  });
}

async function getInventoryValueReport() {
  const items = await InventoryItem.find().lean();
  const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);
  
  const categoryBreakdown = items.reduce((acc: any, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { count: 0, value: 0 };
    }
    acc[item.category].count++;
    acc[item.category].value += item.totalValue;
    return acc;
  }, {});
  
  return NextResponse.json({
    title: 'Raport wartości magazynu',
    totalValue,
    categoryBreakdown,
    totalItems: items.length
  });
}

async function getMovementSummaryReport() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const movements = await InventoryMovement.find({
    createdAt: { $gte: thirtyDaysAgo }
  }).lean();
  
  const summary = movements.reduce((acc: any, movement) => {
    if (!acc[movement.type]) {
      acc[movement.type] = { count: 0, quantity: 0 };
    }
    acc[movement.type].count++;
    acc[movement.type].quantity += movement.quantity;
    return acc;
  }, {});
  
  return NextResponse.json({
    title: 'Raport ruchów magazynowych (ostatnie 30 dni)',
    summary,
    totalMovements: movements.length
  });
}
