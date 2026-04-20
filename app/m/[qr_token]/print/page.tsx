import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function PrintMenuPage({ params }: { params: { qr_token: string } }) {
  const supabase = createClient();
  const { data: business } = await supabase.from('businesses').select('*').eq('qr_token', params.qr_token).maybeSingle();
  if (!business) notFound();

  const { data: categories } = await supabase
    .from('menu_categories')
    .select('name, dishes(name,description,price,is_active)')
    .eq('business_id', business.id)
    .eq('is_active', true)
    .order('sort_order');

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Menú imprimible - {business.name}</h1>
      <p className="mb-6 text-slate-600">Lista para exportar como PDF desde el navegador.</p>
      {categories?.map((cat: any) => (
        <section key={cat.name} className="mb-4">
          <h2 className="text-xl font-semibold">{cat.name}</h2>
          {cat.dishes.filter((d: any) => d.is_active).map((dish: any) => (
            <div key={dish.name} className="flex justify-between border-b py-2 text-sm">
              <div>
                <p className="font-medium">{dish.name}</p>
                <p className="text-slate-500">{dish.description}</p>
              </div>
              <p>${dish.price}</p>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
