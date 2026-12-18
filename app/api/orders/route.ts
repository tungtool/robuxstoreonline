import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const schema = z.object({
  email: z.string().email(),
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(10) }))
    .min(1)
    .max(10),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Thông tin đơn hàng không hợp lệ.' }, { status: 400 });
  try {
    const ids = [...new Set(parsed.data.items.map((x) => x.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: ids }, active: true, kind: { in: ['DIGITAL_GOOD', 'GIFT_CARD'] } },
    });
    if (products.length !== ids.length) return NextResponse.json({ error: 'Có sản phẩm không khả dụng.' }, { status: 400 });
    const lines = parsed.data.items.map((i) => {
      const p = products.find((x) => x.id === i.productId)!;
      return { productId: p.id, quantity: i.quantity, unitVnd: p.priceVnd };
    });
    const totalVnd = lines.reduce((s, x) => s + x.unitVnd * x.quantity, 0);
    const code = `RS-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString('hex').toUpperCase()}`;
    const order = await prisma.order.create({
      data: { code, customerEmail: parsed.data.email.toLowerCase(), totalVnd, items: { create: lines } },
      select: { id: true, code: true, totalVnd: true, status: true, paymentStatus: true, createdAt: true },
    });
    return NextResponse.json({ data: order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Không thể tạo đơn. Hãy kiểm tra database.' }, { status: 503 });
  }
}

// Tra cứu: bắt buộc có cả mã đơn và email để tránh dò đơn của người khác.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code')?.trim();
  const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase();
  if (!code || !email) return NextResponse.json({ error: 'Cần mã đơn và email.' }, { status: 400 });
  try {
    const order = await prisma.order.findFirst({
      where: { code, customerEmail: email },
      select: {
        code: true, totalVnd: true, status: true, paymentStatus: true, createdAt: true,
        items: { select: { quantity: true, unitVnd: true, product: { select: { name: true } } } },
      },
    });
    if (!order) return NextResponse.json({ error: 'Không tìm thấy đơn hàng.' }, { status: 404 });
    return NextResponse.json({ data: order });
  } catch {
    return NextResponse.json({ error: 'Database is not ready.' }, { status: 503 });
  }
}
