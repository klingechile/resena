'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { v4 as uuid } from 'uuid';
import { createClient } from '@/lib/supabase/client';
import { slugify } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const schema = z.object({
  name: z.string().min(2),
  rut: z.string().min(6),
  address: z.string().min(3),
  phone: z.string().min(6),
  billing_email: z.string().email(),
  legal_name: z.string().min(3),
  business_line: z.string().min(3),
  categories: z.string().min(2),
  schedule_json: z.string().min(2)
});

export function BusinessForm({ business }: { business?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: business
      ? { ...business, categories: business.categories?.join(', '), schedule_json: JSON.stringify(business.schedule_json) }
      : { schedule_json: '{"lun-vie":"09:00-18:00"}' }
  });

  const uploadLogo = async () => {
    if (!logoFile) return business?.logo_url;
    const filePath = `logos/${Date.now()}-${logoFile.name}`;
    const { error } = await supabase.storage.from('public').upload(filePath, logoFile, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from('public').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const onSubmit = async (values: z.infer<typeof schema>) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    try {
      const logoUrl = await uploadLogo();
      const payload = {
        owner_id: auth.user.id,
        name: values.name,
        slug: slugify(values.name),
        rut: values.rut,
        address: values.address,
        phone: values.phone,
        billing_email: values.billing_email,
        legal_name: values.legal_name,
        business_line: values.business_line,
        categories: values.categories.split(',').map((v) => v.trim()).filter(Boolean),
        schedule_json: JSON.parse(values.schedule_json),
        logo_url: logoUrl,
        qr_token: business?.qr_token ?? uuid(),
        status: 'active'
      };

      const query = business
        ? supabase.from('businesses').update(payload).eq('id', business.id)
        : supabase.from('businesses').insert(payload);

      const { error } = await query;
      if (error) throw error;

      if (!business) {
        const { data: created } = await supabase
          .from('businesses')
          .select('id')
          .eq('owner_id', auth.user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        await supabase.from('profiles').update({ business_id: created.id }).eq('id', auth.user.id);
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  return (
    <Card className="space-y-4">
      <h2 className="text-xl font-semibold">{business ? 'Editar local' : 'Registrar local'}</h2>
      <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <Input placeholder="Nombre" {...register('name')} />
        <Input placeholder="RUT" {...register('rut')} />
        <Input placeholder="Dirección" {...register('address')} />
        <Input placeholder="Teléfono" {...register('phone')} />
        <Input placeholder="Email facturación" {...register('billing_email')} />
        <Input placeholder="Razón social" {...register('legal_name')} />
        <Input placeholder="Giro" {...register('business_line')} />
        <Input placeholder="Categorías (coma separadas)" {...register('categories')} />
        <Textarea className="md:col-span-2" placeholder='Horario JSON' {...register('schedule_json')} />
        <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} />
        <Button disabled={isSubmitting}>{business ? 'Guardar cambios' : 'Crear local'}</Button>
      </form>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </Card>
  );
}
