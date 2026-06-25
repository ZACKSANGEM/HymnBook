import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsContext = createContext();

const FONT_SIZES = {
  small: { body: 14, title: 18, verseLabel: 12 },
  medium: { body: 16, title: 22, verseLabel: 14 },
  large: { body: 20, title: 26, verseLabel: 16 },
};

export function SettingsProvider({ children }) {
  const systemScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(systemScheme === 'dark');
  const [fontSizeKey, setFontSizeKey] = useState('medium');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme');
        const savedFont = await AsyncStorage.getItem('@fontSize');
        if (savedTheme !== null) setDarkMode(savedTheme === 'dark');
        if (savedFont !== null) setFontSizeKey(savedFont);
      } catch (e) { /* ignore */ }
      setLoaded(true);
    })();
  }, []);

  const toggleDarkMode = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await AsyncStorage.setItem('@theme', next ? 'dark' : 'light');
  };

  const changeFontSize = async (key) => {
    setFontSizeKey(key);
    await AsyncStorage.setItem('@fontSize', key);
  };

  const colors = darkMode
    ? { bg: '#121212', text: '#FFFFFF', secondary: '#AAAAAA', accent: '#00BCD4', card: '#1E1E1E', border: '#333333' }
    : { bg: '#FFFFFF', text: '#000000', secondary: '#444444', accent: '#00BCD4', card: '#F5F5F5', border: '#E0E0E0' };

  const fontSize = FONT_SIZES[fontSizeKey];

  return (
    <SettingsContext.Provider value={{ darkMode, toggleDarkMode, fontSizeKey, changeFontSize, colors, fontSize, loaded }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
export { FONT_SIZES };
