'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9" />;
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <div className="flex items-center gap-1 p-1 rounded-full border border-white/10 bg-white/5">
      <button
        onClick={() => setTheme('light')}
        className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-[#c8102e] text-white' : 'text-zinc-400 hover:text-white'}`}
        aria-label="Licht thema"
        title="Licht thema"
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-[#c8102e] text-white' : 'text-zinc-400 hover:text-white'}`}
        aria-label="Donker thema"
        title="Donker thema"
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => setTheme('system')}
        className={`p-1.5 rounded-full transition-colors ${theme === 'system' ? 'bg-[#c8102e] text-white' : 'text-zinc-400 hover:text-white'}`}
        aria-label="Systeem thema"
        title="Systeem thema"
      >
        <Monitor className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
