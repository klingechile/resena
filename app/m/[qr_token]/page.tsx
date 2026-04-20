import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PublicMenu } from '@/components/menu/public-menu';

export default async function PublicMenuPage({ params }: { params: { qr_token: string } }) {
  const supabase = createClient();
  const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('qr_token', params.qr_token)
    .maybeSingle();

  if (!business) notFound();
  if (business.status !== 'active') {
    return <div className="mx-auto max-w-xl p-6 text-center"><h1 className="text-2xl font-semibold">Menú no disponible</h1></div>;
  }

  const { data: categories } = await supabase
    .from('menu_categories')
    .select('*, dishes(*)')
    .eq('business_id', business.id)
    .eq('is_active', true)
    .order('sort_order');

  return <PublicMenu business={business} categories={categories ?? []} />;
}
