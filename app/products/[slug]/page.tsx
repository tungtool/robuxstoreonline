import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { OrderForm } from '@/components/order-form';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product
    .findFirst({ where: { slug, active: true, kind: { in: ['DIGITAL_GOOD', 'GIFT_CARD'] } } })
    .catch(() => null);
  if (!product) notFound();
  return (
    <main className="container py-14">
      <div className="card mx-auto max-w-xl p-7">
        <div className="grid h-32 place-items-center rounded-xl bg-blue-50 text-5xl font-black text-blue-600">R$</div>
        <h1 className="mt-5 text-2xl font-bold">{product.name}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{product.description || 'Sản phẩm số'}</p>
        <div className="mt-4 text-xl font-bold text-blue-700">{product.priceVnd.toLocaleString('vi-VN')} ₫</div>
        <OrderForm productId={product.id} />
      </div>
    </main>
  );
}
