'use client';

import { Sun, Moon } from '@phosphor-icons/react';

// The `dark` class on <html> is the only theme state; public/theme-init.js sets it before paint.
const toggleTheme = () => {
  const isDark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {
    // Storage can be blocked (private mode); the toggle still works for this visit.
  }
};

const ThemeToggle = ({ isScrolled }: { isScrolled?: boolean }) => (
  <button
    type='button'
    onClick={toggleTheme}
    className={`inline-flex items-center rounded-lg px-3 py-2 text-black transition duration-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 ${
      isScrolled ? 'bg-black/5 hover:bg-black/10' : 'bg-white shadow hover:bg-gray-100'
    }`}
    title='Toggle dark mode'
    aria-label='Toggle dark mode'
  >
    <Moon size={20} weight='bold' className='dark:hidden' />
    <Sun size={20} weight='bold' className='hidden dark:block' />
  </button>
);

export default ThemeToggle;
