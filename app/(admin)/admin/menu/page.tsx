import { redirect } from 'next/navigation';
import { MenuManager } from '@/components/admin/menu-manager';
import { createClient } from '@/lib/supabase/server';
import { getCurrentBusiness } from '@/lib/data';

export default async function MenuPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect('/admin/onboarding');

  const supabase = createClient();
  const [{ data: categories }, { data: dishes }] = await Promise.all([
    supabase.from('menu_categories').select('*').eq('business_id', business.id).order('sort_order'),
    supabase.from('dishes').select('*').eq('business_id', business.id).order('created_at', { ascending: false })
  ]);

  return <MenuManager businessId={business.id} categories={categories ?? []} dishes={dishes ?? []} />;
}
