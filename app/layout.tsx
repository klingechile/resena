import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Resena SaaS MVP',
  description: 'Menú digital con QR y pedidos en tiempo real'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
