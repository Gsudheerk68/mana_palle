import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CART_KEY = "vg_cart";
const CartContext = createContext(null);

const emptyCart = { store: null, items: [] };

const loadCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch {
    /* ignore corrupt data */
  }
  return emptyCart;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage may be unavailable */
    }
  }, [cart]);

  // Returns "added" | "different-store" | "out-of-stock" | "max"
  const addItem = useCallback(
    (product, store, { replace = false } = {}) => {
      if (product.stock < 1) return "out-of-stock";

      const differentStore =
        cart.store && cart.items.length > 0 && cart.store._id !== store._id;
      if (differentStore && !replace) return "different-store";

      const base = differentStore ? emptyCart : cart;
      const existing = base.items.find((i) => i.productId === product._id);
      if (existing && existing.quantity >= product.stock) return "max";

      const items = existing
        ? base.items.map((i) =>
            i.productId === product._id
              ? { ...i, quantity: i.quantity + 1, stock: product.stock }
              : i
          )
        : [
            ...base.items,
            {
              productId: product._id,
              name: product.name,
              price: product.price,
              unit: product.unit,
              stock: product.stock,
              quantity: 1,
            },
          ];

      setCart({
        store: { _id: store._id, name: store.name, village: store.village },
        items,
      });
      return "added";
    },
    [cart]
  );

  // Sets an exact quantity; 0 or less removes the item
  const setQuantity = useCallback((productId, quantity) => {
    setCart((prev) => {
      const items = prev.items
        .map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(quantity, i.stock) }
            : i
        )
        .filter((i) => i.quantity > 0);
      return items.length ? { ...prev, items } : emptyCart;
    });
  }, []);

  const removeItem = useCallback((productId) => setQuantity(productId, 0), [setQuantity]);
  const clearCart = useCallback(() => setCart(emptyCart), []);

  const getQuantity = useCallback(
    (productId) => cart.items.find((i) => i.productId === productId)?.quantity || 0,
    [cart]
  );

  const { itemCount, totalAmount } = useMemo(
    () => ({
      itemCount: cart.items.reduce((sum, i) => sum + i.quantity, 0),
      totalAmount: cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart, itemCount, totalAmount,
        addItem, setQuantity, removeItem, clearCart, getQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};
