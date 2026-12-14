'use client';

import Link from 'next/link';
import { ShoppingCart, Menu, X, Search } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useLanguage } from '@/lib/language-context';
import { useState } from 'react';
import { ThemeToggle } from './theme-toggle';
import { LanguageSwitcher } from './language-switcher';

export function Header() {
  const { getItemCount } = useCart();
  const { t } = useLanguage();
  const count = getItemCount();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/categorie/remmen', label: t('nav.brakes') || 'Remmen' },
    { href: '/categorie/filters', label: t('nav.filters') || 'Filters' },
    { href: '/categorie/banden', label: t('nav.tires') || 'Banden' },
    { href: '/categorie/olie', label: t('nav.oil') || 'Olie' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#c8102e] animate-pulse" />
          <span>CarStore<span className="text-[#c8102e]">Parts</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-zinc-400 hover:text-white transition-colors relative group"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#c8102e] transition-all group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/zoeken"
            className="p-2 text-zinc-300 hover:text-white transition-colors"
            aria-label="Zoeken"
          >
            <Search className="w-5 h-5" />
          </Link>
          <div className="hidden sm:flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <Link
            href="/winkelwagen"
            className="relative p-2 text-zinc-300 hover:text-white transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#c8102e] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <Link
            href="/admin"
            className="hidden sm:block text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Admin
          </Link>
          <button
            className="md:hidden p-2 text-zinc-300"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-white/10 bg-black/95 px-4 py-4 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-zinc-300 hover:text-white py-2"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
