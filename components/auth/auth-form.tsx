'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const registerSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = registerSchema.omit({ full_name: true });

export function RegisterForm() {
  const [message, setMessage] = useState('');
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { full_name: values.full_name, role: 'admin_local' } }
    });
    if (error) return setMessage(error.message);
    setMessage('Cuenta creada. Revisa tu correo para confirmar si aplica.');
    router.push('/admin/onboarding');
  };

  return (
    <Card className="w-full space-y-4">
      <h1 className="text-2xl font-semibold">Registro admin local</h1>
      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input placeholder="Nombre completo" {...register('full_name')} />
        {errors.full_name && <p className="text-xs text-red-600">Nombre requerido</p>}
        <Input placeholder="Email" type="email" {...register('email')} />
        <Input placeholder="Contraseña" type="password" {...register('password')} />
        <Button disabled={isSubmitting} className="w-full">Crear cuenta</Button>
      </form>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </Card>
  );
}

export function LoginForm() {
  const [message, setMessage] = useState('');
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) return setMessage(error.message);
    router.push('/admin/dashboard');
    router.refresh();
  };

  return (
    <Card className="w-full space-y-4">
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input placeholder="Email" type="email" {...register('email')} />
        <Input placeholder="Contraseña" type="password" {...register('password')} />
        <Button disabled={isSubmitting} className="w-full">Ingresar</Button>
      </form>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </Card>
  );
}

export function ForgotPasswordForm() {
  const [message, setMessage] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string }>();

  const onSubmit = async ({ email }: { email: string }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`
    });
    setMessage(error?.message ?? 'Revisa tu email para restablecer contraseña.');
  };

  return (
    <Card className="w-full space-y-4">
      <h1 className="text-2xl font-semibold">Recuperar contraseña</h1>
      <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input placeholder="Email" type="email" {...register('email', { required: true })} />
        <Button disabled={isSubmitting} className="w-full">Enviar enlace</Button>
      </form>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </Card>
  );
}
