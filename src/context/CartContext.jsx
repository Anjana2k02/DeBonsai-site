import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from './StoreContext';
import { firstImage, priceValue } from '../lib/format';

const CartContext = createContext(null);
const STORAGE_KEY = 'debonsai-cart';

export const useCart = () => useContext(CartContext);

const readStoredCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((i) => i && i.id != null && i.qty > 0) : [];
  } catch {
    return [];
  }
};

const toCartItem = (plant, qty) => ({
  id: plant.id,
  name: plant.name,
  price: priceValue(plant.price),
  image: firstImage(plant),
  category: plant.categories?.name || '',
  qty,
});

const CartContextProvider = ({ children }) => {
  const { plantList, loadingPlants, plantError } = useStore();
  const [items, setItems] = useState(readStoredCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Once the catalog loads, refresh saved items with current price/name/image
  // and drop anything that is no longer for sale.
  useEffect(() => {
    if (loadingPlants || plantError || plantList.length === 0) return;
    setItems((prev) =>
      prev.flatMap((item) => {
        const plant = plantList.find((p) => String(p.id) === String(item.id));
        return plant ? [toCartItem(plant, item.qty)] : [];
      })
    );
  }, [plantList, loadingPlants, plantError]);

  const addToCart = useCallback((plant, qty = 1, { openDrawer = true } = {}) => {
    setItems((prev) => {
      const existing = prev.find((i) => String(i.id) === String(plant.id));
      if (existing) {
        return prev.map((i) => (i === existing ? { ...i, qty: Math.min(i.qty + qty, 99) } : i));
      }
      return [...prev, toCartItem(plant, qty)];
    });
    if (openDrawer) setDrawerOpen(true);
  }, []);

  const setQty = useCallback((id, qty) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => String(i.id) !== String(id))
        : prev.map((i) => (String(i.id) === String(id) ? { ...i, qty: Math.min(qty, 99) } : i))
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setItems((prev) => prev.filter((i) => String(i.id) !== String(id)));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    }),
    [items, drawerOpen, addToCart, setQty, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContextProvider;
