import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const statusLabel: Record<string, string> = {
  PENDING_PAYMENT: 'Chờ thanh toán', PAID: 'Đã thanh toán', PROCESSING: 'Đang xử lý',
  COMPLETED: 'Hoàn tất', FAILED: 'Thất bại', CANCELLED: 'Đã hủy', REFUNDED: 'Đã hoàn tiền',
};

type SP = { code?: string | string[]; email?: string | string[] };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)?.trim();

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const code = one(sp.code);
  const email = one(sp.email)?.toLowerCase();
  const searched = Boolean(code && email);
  const order = searched
    ? await prisma.order
        .findFirst({
          where: { code, customerEmail: email },
          include: { items: { include: { product: { select: { name: true } } } } },
        })
        .catch(() => null)
    : null;

  return (
    <main className="container py-16">
      <div className="mx-auto max-w-xl">
        <p className="text-sm font-semibold text-blue-600">ĐƠN HÀNG</p>
        <h1 className="mt-2 text-3xl font-bold">Tra cứu đơn hàng</h1>
        <p className="mt-3 text-slate-500">Nhập mã đơn và email đã dùng khi đặt hàng.</p>
        <form className="card mt-7 grid gap-2 p-3" method="GET" action="/orders">
          <input name="code" defaultValue={code} placeholder="Mã đơn, ví dụ: RS-..." required
            className="rounded-lg border border-slate-200 px-3 py-3 outline-none focus:border-blue-500" />
          <input name="email" type="email" defaultValue={email} placeholder="Email" required
            className="rounded-lg border border-slate-200 px-3 py-3 outline-none focus:border-blue-500" />
          <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">Tra cứu</button>
        </form>
        {searched && !order && (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Không tìm thấy đơn hàng phù hợp.</div>
        )}
        {order && (
          <div className="card mt-5 p-5 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Mã đơn</span><b>{order.code}</b></div>
            <div className="mt-2 flex justify-between"><span className="text-slate-500">Trạng thái</span><b>{statusLabel[order.status] ?? order.status}</b></div>
            <div className="mt-2 flex justify-between"><span className="text-slate-500">Tổng tiền</span><b>{order.totalVnd.toLocaleString('vi-VN')} ₫</b></div>
            <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between"><span>{i.product.name} × {i.quantity}</span><span>{(i.unitVnd * i.quantity).toLocaleString('vi-VN')} ₫</span></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
