import Link from 'next/link';
import { LoginForm } from '@/components/auth/auth-form';

export default function LoginPage() {
  return (
    <div className="w-full space-y-3">
      <LoginForm />
      <div className="text-sm text-slate-600">
        <Link href="/forgot-password" className="underline">¿Olvidaste contraseña?</Link>
      </div>
    </div>
  );
}
