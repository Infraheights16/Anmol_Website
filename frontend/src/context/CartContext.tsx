import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "../types/api";

/** One line in the cart, as saved in localStorage. */
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  packLabel: string;
  image: string;
  price: number;
  quantity: number;
}

interface CartValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (pack: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartValue | null>(null);

// v2: product ids are now MongoDB ids, so carts saved with the old numeric
// ids (v1) are dropped instead of showing packs that no longer match.
const STORAGE_KEY = "anmol_cart_v2";

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const items: CartItem[] = raw ? JSON.parse(raw) : [];
    // Pack photos moved from .png to .webp (Dec 2026). Carts saved before
    // that still hold the old paths, which no longer exist.
    return items.map((i) => ({ ...i, image: i.image.replace(/^(\/images\/packs\/.+)\.png$/, "$1.webp") }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable - cart stays in memory for this session */
    }
  }, [items]);

  const addItem = (pack: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === pack.id);

      if (existing) {
        return prev.map((i) =>
          i.id === pack.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }

      return [
        ...prev,
        {
          id: pack.id,
          slug: pack.slug,
          name: pack.name,
          packLabel: pack.packLabel,
          image: pack.image,
          price: pack.price,
          quantity,
        },
      ];
    });

    setIsOpen(true);
  };

  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return removeItem(id);
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setItems([]);

  const { totalItems, subtotal } = useMemo(
    () =>
      items.reduce(
        (acc, i) => ({
          totalItems: acc.totalItems + i.quantity,
          subtotal: acc.subtotal + i.price * i.quantity,
        }),
        { totalItems: 0, subtotal: 0 }
      ),
    [items]
  );

  const value: CartValue = {
    items,
    totalItems,
    subtotal,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// The hook lives beside its provider on purpose; the only cost is that
// editing this file does a full reload instead of a hot swap.
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
