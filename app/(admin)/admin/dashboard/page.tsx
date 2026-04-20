import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { getCurrentBusiness } from '@/lib/data';

export default async function DashboardPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect('/admin/onboarding');

  const supabase = createClient();
  const [{ count: dishes }, { count: orders }] = await Promise.all([
    supabase.from('dishes').select('*', { count: 'exact', head: true }).eq('business_id', business.id),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('business_id', business.id)
  ]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card><p className="text-sm text-slate-500">Local</p><p className="text-xl font-semibold">{business.name}</p></Card>
      <Card><p className="text-sm text-slate-500">Platos activos</p><p className="text-xl font-semibold">{dishes ?? 0}</p></Card>
      <Card><p className="text-sm text-slate-500">Pedidos totales</p><p className="text-xl font-semibold">{orders ?? 0}</p></Card>
      <Card><p className="text-sm text-slate-500">Menú público</p><p className="text-sm">/m/{business.qr_token}</p></Card>
    </div>
  );
}
