'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/store/cart';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function PublicMenu({ business, categories }: { business: any; categories: any[] }) {
  const { items, addItem, removeItem, clear, notes, setNotes } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState('mesa');
  const [tableNumber, setTableNumber] = useState('');
  const [status, setStatus] = useState('');

  const subtotal = items.reduce((acc, it) => acc + it.price * it.qty, 0);
  const supabase = createClient();

  const submitOrder = async () => {
    if (!items.length) return;
    const payload = {
      business_id: business.id,
      customer_name: customerName || null,
      order_type: orderType,
      table_number: tableNumber || null,
      notes,
      items_json: items,
      subtotal,
      total: subtotal,
      status: 'nuevo'
    };

    const { error } = await supabase.from('orders').insert(payload);
    if (error) return setStatus(error.message);
    setStatus('Pedido enviado ✅');
    clear();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <div className="flex items-center gap-3">
        {business.logo_url && <Image src={business.logo_url} width={60} height={60} alt={business.name} className="rounded-full" />}
        <div>
          <h1 className="text-2xl font-bold">{business.name}</h1>
          <p className="text-sm text-slate-600">{business.address}</p>
        </div>
      </div>

      <Link className="text-sm underline" href={`/m/${business.qr_token}/print`}>Vista imprimible PDF</Link>

      {categories.map((category) => (
        <section key={category.id} className="space-y-2">
          <h2 className="text-lg font-semibold">{category.name}</h2>
          {category.dishes.filter((d: any) => d.is_active).map((dish: any) => (
            <Card key={dish.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{dish.name} {dish.is_featured && '⭐'}</p>
                  <p className="text-sm text-slate-600">{dish.description}</p>
                  <p className="font-medium">${dish.price}</p>
                </div>
                {dish.image_url && <Image src={dish.image_url} alt={dish.name} width={84} height={84} className="rounded-md object-cover" />}
              </div>
              <Button onClick={() => addItem({ dish_id: dish.id, name: dish.name, price: dish.price, qty: 1 })}>Agregar</Button>
            </Card>
          ))}
        </section>
      ))}

      <Card className="space-y-3">
        <h3 className="text-lg font-semibold">Carrito</h3>
        {items.map((item) => (
          <div key={item.dish_id} className="flex items-center justify-between text-sm">
            <span>{item.name} x {item.qty}</span>
            <div className="flex items-center gap-2">
              <span>${item.price * item.qty}</span>
              <Button variant="outline" onClick={() => removeItem(item.dish_id)}>Quitar</Button>
            </div>
          </div>
        ))}
        <p className="font-semibold">Total: ${subtotal}</p>
        <Input placeholder="Nombre (opcional)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        <select className="rounded-md border p-2 text-sm" value={orderType} onChange={(e) => setOrderType(e.target.value)}>
          <option value="mesa">Mesa</option>
          <option value="retiro">Retiro</option>
        </select>
        {orderType === 'mesa' && <Input placeholder="Número de mesa" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} />}
        <Textarea placeholder="Observaciones" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Button onClick={submitOrder}>Confirmar pedido</Button>
        {status && <p className="text-sm text-slate-600">{status}</p>}
      </Card>
    </div>
  );
}
