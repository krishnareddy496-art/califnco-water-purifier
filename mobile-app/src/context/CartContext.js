import React, { createContext, useContext, useState, useMemo } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const { isApprovedDealer } = useAuth();

  const addToCart = (product, quantity = null) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      const minQty = isApprovedDealer ? (product.minWholesaleQty || 5) : 1;
      const addQty = quantity !== null ? quantity : existing ? 1 : minQty;

      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + (quantity !== null ? quantity : 1) }
            : item
        );
      }
      return [...prev, { ...product, quantity: addQty }];
    });
  };

  const updateQuantity = (productId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: newQty } : item))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalItems = 0;
    let hasMoqViolation = false;

    cart.forEach((item) => {
      const unitPrice = isApprovedDealer ? item.wholesalePrice : item.retailPrice;
      subtotal += unitPrice * item.quantity;
      totalItems += item.quantity;
      if (isApprovedDealer && item.quantity < (item.minWholesaleQty || 5)) {
        hasMoqViolation = true;
      }
    });

    const deliveryFee = subtotal > 1000 || isApprovedDealer || subtotal === 0 ? 0 : 99;
    const gstAmount = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + gstAmount + deliveryFee;

    return {
      subtotal,
      totalItems,
      deliveryFee,
      gstAmount,
      grandTotal,
      hasMoqViolation
    };
  }, [cart, isApprovedDealer]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        ...totals
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
