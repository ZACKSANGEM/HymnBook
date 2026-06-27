import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RecentContext = createContext();

const MAX_RECENT = 8;
const STORAGE_KEY = '@recentHymns';

export function RecentProvider({ children }) {
  const [recentIds, setRecentIds] = useState([]);

  // Load from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setRecentIds(JSON.parse(stored));
      } catch (e) { /* ignore */ }
    })();
  }, []);

  // Save whenever the list changes
  const persist = async (ids) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) { /* ignore */ }
  };

  const addRecent = useCallback((hymnId) => {
    setRecentIds((prev) => {
      // Remove if already exists, then prepend
      const filtered = prev.filter((id) => id !== hymnId);
      const next = [hymnId, ...filtered].slice(0, MAX_RECENT);
      persist(next);
      return next;
    });
  }, []);

  return (
    <RecentContext.Provider value={{ recentIds, addRecent }}>
      {children}
    </RecentContext.Provider>
  );
}

export const useRecent = () => useContext(RecentContext);
