import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Luôn trả 200 để Render không đánh dấu deploy lỗi khi DB đang khởi động;
// trạng thái DB nằm trong trường "db".
export async function GET() {
  let db = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    db = true;
  } catch {}
  return NextResponse.json({ ok: true, db, service: 'robux-store', timestamp: new Date().toISOString() });
}
