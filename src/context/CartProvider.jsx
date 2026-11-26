import { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CartContext } from './cart-context';
import { useAuth } from '../hooks/useAuth';
import { toggleFavInFirestore, subscribeToFavourites } from '../services/favourites';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const isGuest = !user;

  // Cart stays in localStorage (just like Week 5)
  const cartKey = user ? `ce-cart-${user.uid}` : 'ce-cart-guest';
  const [cart, setCart] = useLocalStorage(cartKey, [], isGuest);

  // Favourites now come from Firestore! 
  const [favorites, setFavorites] = useState([]);

  // Listen to Firestore for favourites
  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const unsubscribe = subscribeToFavourites(user.uid, setFavorites);
    return unsubscribe;
  }, [user]);

  const count = cart.reduce((n, line) => n + line.qty, 0);
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const changeQty = (itemId, delta) => {
    setCart((prev) =>
      prev.map((line) =>
        line.item.id === itemId ? { ...line, qty: line.qty + delta } : line
      ).filter((line) => line.qty > 0)
    );
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId));
  };

  const clearCart = () => setCart([]);

  const toggleFavorite = (itemId) => {
    if (!user) return;
    const isFav = favorites.includes(itemId);
    toggleFavInFirestore(user.uid, itemId, isFav);
  };

  return (
    <CartContext.Provider
      value={{ cart, count, total, addToCart, changeQty, removeFromCart, clearCart, favorites, toggleFavorite }}
    >
      {children}
    </CartContext.Provider>
  );
}