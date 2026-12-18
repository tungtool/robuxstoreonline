import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Robux Store',
  description: 'Robux Store – cửa hàng sản phẩm số.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>
        <Header />
        {children}
        <footer className="mt-20 border-t border-slate-200 bg-white py-8">
          <div className="container text-sm text-slate-500">
            © {new Date().getFullYear()} Robux Store · Cửa hàng sản phẩm số.
          </div>
        </footer>
      </body>
    </html>
  );
}
