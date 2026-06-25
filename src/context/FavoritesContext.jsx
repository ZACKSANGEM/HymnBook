import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('@favorites');
        if (saved) setFavorites(JSON.parse(saved));
      } catch (e) { /* ignore */ }
      setLoaded(true);
    })();
  }, []);

  const toggleFavorite = async (hymnId) => {
    const next = favorites.includes(hymnId)
      ? favorites.filter((id) => id !== hymnId)
      : [...favorites, hymnId];
    setFavorites(next);
    await AsyncStorage.setItem('@favorites', JSON.stringify(next));
  };

  const isFavorite = (hymnId) => favorites.includes(hymnId);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, loaded }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
