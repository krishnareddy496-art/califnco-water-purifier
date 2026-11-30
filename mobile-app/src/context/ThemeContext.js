import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

const LIGHT_THEME = {
  dark: false,
  bg: '#f8fafc',
  card: '#ffffff',
  cardAlt: '#f1f5f9',
  text: '#0f172a',
  textMuted: '#64748b',
  border: '#e2e8f0',
  primary: '#0284c7',
  primarySoft: '#e0f2fe',
  dealerAccent: '#f59e0b',
  dealerSoft: '#fef3c7',
  success: '#10b981',
  successSoft: '#d1fae5',
  danger: '#ef4444',
  dangerSoft: '#fee2e2',
  navBg: '#ffffff'
};

const DARK_THEME = {
  dark: true,
  bg: '#0f172a',
  card: '#1e293b',
  cardAlt: '#334155',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  border: '#334155',
  primary: '#38bdf8',
  primarySoft: '#0c4a6e',
  dealerAccent: '#fbbf24',
  dealerSoft: '#451a03',
  success: '#34d399',
  successSoft: '#064e3b',
  danger: '#f87171',
  dangerSoft: '#450a0a',
  navBg: '#1e293b'
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const colors = isDark ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
