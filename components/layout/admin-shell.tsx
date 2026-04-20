'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const nav = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/business', label: 'Mi local' },
  { href: '/admin/menu', label: 'Menú' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/qr', label: 'QR' }
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-3">
          <span className="font-bold">Resena Admin</span>
          <nav className="flex gap-2 overflow-x-auto">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn('rounded-md px-3 py-1 text-sm', pathname === item.href ? 'bg-brand-500 text-white' : 'bg-slate-100')}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button variant="outline" onClick={signOut}>Salir</Button>
        </div>
      </header>
      <div className="mx-auto max-w-6xl p-4">{children}</div>
    </div>
  );
}
