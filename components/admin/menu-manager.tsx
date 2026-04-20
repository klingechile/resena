'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function MenuManager({ businessId, categories, dishes }: { businessId: string; categories: any[]; dishes: any[] }) {
  const supabase = createClient();
  const [categoryName, setCategoryName] = useState('');
  const [dish, setDish] = useState({ name: '', description: '', price: '', category_id: '', tags: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const addCategory = async () => {
    if (!categoryName) return;
    await supabase.from('menu_categories').insert({ business_id: businessId, name: categoryName, sort_order: categories.length + 1, is_active: true });
    location.reload();
  };

  const addDish = async () => {
    let image_url = null;
    if (imageFile) {
      const filePath = `dishes/${Date.now()}-${imageFile.name}`;
      await supabase.storage.from('public').upload(filePath, imageFile, { upsert: true });
      image_url = supabase.storage.from('public').getPublicUrl(filePath).data.publicUrl;
    }

    await supabase.from('dishes').insert({
      business_id: businessId,
      category_id: dish.category_id,
      name: dish.name,
      description: dish.description,
      price: Number(dish.price),
      image_url,
      tags: dish.tags.split(',').map((v) => v.trim()).filter(Boolean),
      is_featured: false,
      is_active: true
    });
    location.reload();
  };

  const toggleDish = async (id: string, is_active: boolean) => {
    await supabase.from('dishes').update({ is_active: !is_active }).eq('id', id);
    location.reload();
  };

  return (
    <div className="grid gap-4">
      <Card className="space-y-3">
        <h3 className="font-semibold">Nueva categoría</h3>
        <div className="flex gap-2">
          <Input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Ej: Cafés" />
          <Button onClick={addCategory}>Agregar</Button>
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-semibold">Nuevo plato</h3>
        <Input placeholder="Nombre" value={dish.name} onChange={(e) => setDish((p) => ({ ...p, name: e.target.value }))} />
        <Textarea placeholder="Descripción" value={dish.description} onChange={(e) => setDish((p) => ({ ...p, description: e.target.value }))} />
        <Input type="number" placeholder="Precio" value={dish.price} onChange={(e) => setDish((p) => ({ ...p, price: e.target.value }))} />
        <select className="rounded-md border p-2 text-sm" value={dish.category_id} onChange={(e) => setDish((p) => ({ ...p, category_id: e.target.value }))}>
          <option value="">Selecciona categoría</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Input placeholder="Tags coma separadas" value={dish.tags} onChange={(e) => setDish((p) => ({ ...p, tags: e.target.value }))} />
        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
        <Button onClick={addDish}>Crear plato</Button>
      </Card>

      <Card>
        <h3 className="mb-3 font-semibold">Platos</h3>
        <div className="space-y-2">
          {dishes.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded border p-2">
              <div>
                <p className="font-medium">{d.name} - ${d.price}</p>
                <p className="text-xs text-slate-500">{d.description}</p>
              </div>
              <Button variant="outline" onClick={() => toggleDish(d.id, d.is_active)}>{d.is_active ? 'Desactivar' : 'Activar'}</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
