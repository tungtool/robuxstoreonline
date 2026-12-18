'use client';
import { useState } from 'react';

export function OrderForm({ productId }: { productId: string }) {
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  async function submit() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, items: [{ productId, quantity }] }),
      });
      const json = await res.json();
      if (!res.ok) setMessage({ type: 'error', text: json.error || 'Không thể tạo đơn.' });
      else setMessage({ type: 'ok', text: `Đã tạo đơn ${json.data.code}. Hãy lưu mã này để tra cứu cùng email của bạn.` });
    } catch {
      setMessage({ type: 'error', text: 'Lỗi kết nối, vui lòng thử lại.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email nhận thông tin đơn hàng"
        className="w-full rounded-lg border border-slate-200 px-3 py-3 outline-none focus:border-blue-500"
      />
      <input
        type="number"
        min={1}
        max={10}
        value={quantity}
        onChange={(e) => setQuantity(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
        className="w-28 rounded-lg border border-slate-200 px-3 py-3 outline-none focus:border-blue-500"
      />
      <button
        onClick={submit}
        disabled={loading || !email}
        className="block w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Đang tạo đơn…' : 'Đặt hàng'}
      </button>
      {message && (
        <div className={`rounded-xl p-4 text-sm ${message.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
