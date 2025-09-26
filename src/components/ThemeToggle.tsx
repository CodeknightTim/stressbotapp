import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { id: 'light', icon: Sun, label: 'Light' },
    { id: 'dark', icon: Moon, label: 'Dark' },
    { id: 'auto', icon: Monitor, label: 'Auto' }
  ];

  return (
    <div className="flex items-center space-x-1 bg-white/10 dark:bg-black/10 backdrop-blur-sm rounded-lg p-1">
      {themes.map(({ id, icon: Icon, label }) => (
        <motion.button
          key={id}
          onClick={() => setTheme(id as any)}
          className={`relative p-2 rounded-md transition-colors ${
            theme === id
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={label}
        >
          {theme === id && (
            <motion.div
              layoutId="theme-indicator"
              className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-md"
              initial={false}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Icon size={16} className="relative z-10" />
        </motion.button>
      ))}
    </div>
  );
}