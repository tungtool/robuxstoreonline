# Deploy Robux Store lên Render

## Cách nhanh nhất (Blueprint)
1. Đẩy toàn bộ nội dung thư mục này lên một repo GitHub (không commit `.env`).
2. Vào https://render.com → **New + → Blueprint** → chọn repo có `render.yaml`.
3. Render sẽ tự tạo **PostgreSQL** (`robux-store-db`) và **Web Service** (`robux-store`), tự gắn `DATABASE_URL`.
4. Khi được hỏi, nhập `SHOULDCARE_API_KEY` / `SHOULDCARE_WEBHOOK_SECRET` (có thể để trống nếu chưa dùng).
5. Bấm **Apply**, chờ build xong rồi mở `https://<tên-service>.onrender.com/api/health` → phải thấy `"ok": true, "db": true`.

## Những gì đã được sửa để chạy ổn trên Render
- Chuyển `prisma`, `typescript`, `tailwindcss`, `@tailwindcss/postcss`, `@types/*` sang `dependencies`: Render đặt `NODE_ENV=production` nên `npm install` bỏ qua devDependencies, gây lỗi build và lỗi `prisma db push` lúc khởi động.
- Thêm `postinstall: prisma generate`; build chỉ còn `npm install && npm run build`.
- `start:render` chạy `prisma db push --skip-generate` rồi `next start -H 0.0.0.0` (Next tự đọc biến `PORT` của Render).
- `render.yaml` tạo sẵn database và nối `DATABASE_URL` tự động.
- `/api/health` luôn trả 200 và báo trạng thái DB riêng.
- Thêm trang `/products/[slug]` (trước đây link bị 404), form đặt hàng, và tra cứu đơn bằng mã đơn + email.

## Lưu ý
- Free PostgreSQL của Render có thời hạn (hiện khoảng 30 ngày) và mỗi tài khoản chỉ có 1 DB free. Dữ liệu thật nên dùng gói trả phí hoặc DB ngoài (Neon, Supabase…): chỉ cần ghi đè `DATABASE_URL` trong Environment.
- Web service free sẽ ngủ khi không có truy cập, lần mở đầu tiên chậm.
- Giữ `ROBUX_SALES_ENABLED=false` và `SHOULDCARE_WEBHOOK_ENABLED=false` cho đến khi xác minh quyền phân phối và tài liệu webhook chính thức.
- Muốn có sản phẩm hiển thị: thêm vào bảng `Product` (đặt `active=true`, `kind=DIGITAL_GOOD` hoặc `GIFT_CARD`) qua `npx prisma studio` ở máy local trỏ tới DB, hoặc `npm run db:seed` rồi bật `active`.
- Chưa có thanh toán và đăng nhập admin: đơn tạo ra ở trạng thái `PENDING_PAYMENT`.
