import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Electro Market',
  description: 'متجر إلكتروني للأجهزة الكهرومنزلية',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}