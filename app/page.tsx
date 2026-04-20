import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold">Resena MVP</h1>
      <p className="text-slate-600">Plataforma SaaS para menús con QR y pedidos en vivo.</p>
      <div className="flex gap-3">
        <Link href="/register"><Button>Crear cuenta</Button></Link>
        <Link href="/login"><Button variant="outline">Iniciar sesión</Button></Link>
      </div>
    </main>
  );
}
