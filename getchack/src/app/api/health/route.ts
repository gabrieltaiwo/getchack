import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET() {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok', message: 'ESM Pro Lite API is running and connected to Supabase' }, { status: 200 });
  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json({ status: 'error', message: 'Database connection failed' }, { status: 500 });
  }
}
