import React, { createContext, useContext, useState } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = (product) => {
    setItems(prev => prev.find(i => i.id === product.id) ? prev : [...prev, product]);
  };

  const removeItem = (productId) => setItems(prev => prev.filter(i => i.id !== productId));

  const toggleItem = (product) => {
    if (isInWishlist(product.id)) removeItem(product.id);
    else addItem(product);
  };

  const isInWishlist = (productId) => items.some(i => i.id === productId);

  const clearWishlist = () => setItems([]);

  return (
    <WishlistContext.Provider value={{ items, addItem, removeItem, toggleItem, isInWishlist, clearWishlist, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
