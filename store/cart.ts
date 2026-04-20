import { create } from 'zustand';

type CartItem = {
  dish_id: string;
  name: string;
  price: number;
  qty: number;
};

type CartState = {
  items: CartItem[];
  notes: string;
  addItem: (item: CartItem) => void;
  removeItem: (dishId: string) => void;
  clear: () => void;
  setNotes: (notes: string) => void;
};

export const useCart = create<CartState>((set) => ({
  items: [],
  notes: '',
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((it) => it.dish_id === item.dish_id);
      if (existing) {
        return {
          items: state.items.map((it) =>
            it.dish_id === item.dish_id ? { ...it, qty: it.qty + item.qty } : it
          )
        };
      }
      return { items: [...state.items, item] };
    }),
  removeItem: (dishId) => set((state) => ({ items: state.items.filter((it) => it.dish_id !== dishId) })),
  clear: () => set({ items: [], notes: '' }),
  setNotes: (notes) => set({ notes })
}));
