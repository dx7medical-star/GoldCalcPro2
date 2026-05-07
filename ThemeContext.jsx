import React, { createContext, useContext, useEffect, useState } from 'react';

// theme: 'light' | 'dark' | 'system'
const ThemeContext = createContext();

function getSystemDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('gold-calc-theme-v2') || 'system';
  });

  const isDark =
    theme === 'dark' || (theme === 'system' && getSystemDark());

  useEffect(() => {
    const root = document.documentElement;
    const applyDark = theme === 'dark' || (theme === 'system' && getSystemDark());
    if (applyDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('gold-calc-theme-v2', theme);
  }, [theme]);

  // Listen for system preference changes when theme === 'system'
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  // Legacy toggleTheme kept for backward compat
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ isDark, theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}