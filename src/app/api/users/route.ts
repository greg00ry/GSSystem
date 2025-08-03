import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await dbConnect();
  const { username, password, role } = await req.json();
  if (!username || !password || !role) {
    return NextResponse.json({ error: 'Brak loginu, hasła lub roli' }, { status: 400 });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await (new User({ username, password: hashedPassword, role })).save();
  return NextResponse.json({ success: true, user: { username: user.username, role: user.role } });
}

// Pobieranie listy użytkowników
export async function GET(req) {
  await dbConnect();
  // Tymczasowy kod do tworzenia admina
  const url = req.nextUrl || req.url;
  const search = typeof url === 'string' ? url : url.search;
  if (search && search.includes('createAdmin=1')) {
    const exists = await User.findOne({ username: 'admin1' }).exec();
    if (!exists) {
      const hashedPassword = await bcrypt.hash('admin', 10);
      const user = await (new User({ username: 'admin1', password: hashedPassword, role: 'administrator' })).save();
      return NextResponse.json({ success: true, user });
    } else {
      return NextResponse.json({ success: false, message: 'admin1 już istnieje' });
    }
  }
  // Standardowe pobieranie listy użytkowników
  const users = await User.find({}, null, { projection: { username: 1, role: 1 } }).exec();
  return NextResponse.json(users);
}

export async function PUT(req: NextRequest) {
  await dbConnect();
  const token = req.cookies.get('token')?.value;
  const decoded = verifyToken(token || '');
  if (!decoded || decoded.role !== 'administrator') {
    return NextResponse.json({ error: 'Brak uprawnień' }, { status: 403 });
  }
  const { id, role } = await req.json();
  if (!id || !role) {
    return NextResponse.json({ error: 'Brak id lub roli' }, { status: 400 });
  }
  const user = await User.findByIdAndUpdate(id, { role }, { new: true, projection: { username: 1, role: 1 } }).exec();
  if (!user) {
    return NextResponse.json({ error: 'Nie znaleziono użytkownika' }, { status: 404 });
  }
  return NextResponse.json(user);
}
