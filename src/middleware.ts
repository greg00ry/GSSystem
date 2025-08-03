import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

export function middleware(req: NextRequest) {
  // Middleware nie blokuje już dostępu do /admin
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/api/:path*'],
};
