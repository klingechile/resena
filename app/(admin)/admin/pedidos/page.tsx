import { redirect } from 'next/navigation';
import { OrdersBoard } from '@/components/admin/orders-board';
import { createClient } from '@/lib/supabase/server';
import { getCurrentBusiness } from '@/lib/data';

export default async function PedidosPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect('/admin/onboarding');

  const supabase = createClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('business_id', business.id)
    .order('created_at', { ascending: false });

  return <OrdersBoard businessId={business.id} initialOrders={orders ?? []} />;
}
