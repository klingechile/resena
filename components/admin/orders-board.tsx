'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ORDER_STATUSES } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function OrdersBoard({ businessId, initialOrders }: { businessId: string; initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState('all');
  const supabase = createClient();

  useMemo(() => {
    const channel = supabase
      .channel(`orders-${businessId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders', filter: `business_id=eq.${businessId}` }, (payload) => {
        setOrders((prev) => [payload.new, ...prev]);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [businessId, supabase]);

  const updateStatus = async (id: string, oldStatus: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    await supabase.from('order_status_history').insert({ order_id: id, old_status: oldStatus, new_status: newStatus });
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)));
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);
  const newCount = orders.filter((o) => o.status === 'nuevo').length;

  return (
    <div className="space-y-3">
      <Card className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Pedidos <Badge className="ml-2 bg-red-100">Nuevos: {newCount}</Badge></h2>
        <select className="rounded-md border p-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Todos</option>
          {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </Card>
      {filtered.map((order) => (
        <Card key={order.id} className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Pedido #{order.order_number} - {order.customer_name || 'Invitado'}</p>
            <Badge>{order.status}</Badge>
          </div>
          <p className="text-sm">Tipo: {order.order_type} {order.table_number ? `| Mesa: ${order.table_number}` : ''}</p>
          <p className="text-sm">Notas: {order.notes || '-'}</p>
          <pre className="overflow-auto rounded bg-slate-100 p-2 text-xs">{JSON.stringify(order.items_json, null, 2)}</pre>
          <div className="flex flex-wrap gap-2">
            {ORDER_STATUSES.map((status) => (
              <Button key={status} variant={status === order.status ? 'default' : 'outline'} onClick={() => updateStatus(order.id, order.status, status)}>
                {status}
              </Button>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
