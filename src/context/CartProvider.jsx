import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CartContext } from './cart-context';
import { useAuth } from '../hooks/useAuth';
import { toggleFavInFirestore, subscribeToFavourites } from '../services/favourites';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const isGuest = !user;

  const cartKey = user ? `ce-cart-${user.uid}` : 'ce-cart-guest';
  const [cart, setCart] = useLocalStorage(cartKey, [], isGuest);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const unsubscribe = subscribeToFavourites(user.uid, setFavorites);
    return unsubscribe;
  }, [user]);

  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  }, [setCart]);

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev.map((line) =>
        line.item.id === itemId ? { ...line, qty: line.qty + delta } : line
      ).filter((line) => line.qty > 0)
    );
  }, [setCart]);

  // THIS IS THE FUNCTION THAT WAS MISSING
  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId));
  }, [setCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  const toggleFavorite = useCallback((itemId) => {
    if (!user) return;
    const isFav = favorites.includes(itemId);
    toggleFavInFirestore(user.uid, isFav ? 'remove' : 'add', itemId);
  }, [user, favorites]);

  const value = useMemo(() => {
    const count = cart.reduce((n, line) => n + line.qty, 0);
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);
    
    return { 
      cart, count, total, addToCart, changeQty, removeFromCart, clearCart, 
      favorites, toggleFavorite 
    };
  }, [cart, addToCart, changeQty, removeFromCart, clearCart, favorites, toggleFavorite]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}