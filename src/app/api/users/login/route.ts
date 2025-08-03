import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// UWAGA: Zainstaluj jsonwebtoken: npm install jsonwebtoken @types/jsonwebtoken

export async function POST(req: NextRequest) {
  await dbConnect();
  const { username, password } = await req.json();
  if (!username || !password) {
    return NextResponse.json({ error: 'Brak loginu lub hasła' }, { status: 400 });
  }
  const user = await User.findOne({ username }).exec();
  if (!user) {
    return NextResponse.json({ error: 'Nieprawidłowy login lub hasło' }, { status: 401 });
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return NextResponse.json({ error: 'Nieprawidłowy login lub hasło' }, { status: 401 });
  }
  // Generowanie tokena JWT z rolą
  const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  // Ustawienie tokena w cookie
  const response = NextResponse.json({ success: true, user: { username: user.username, role: user.role }, token });
  response.cookies.set('token', token, { httpOnly: true, path: '/', sameSite: 'lax' });
  return response;
}
