'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

export function Header() {
  const { getItemCount } = useCart();
  const count = getItemCount();

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">
          CarStore Parts
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/categorie/remmen" className="text-sm text-gray-600 hover:text-black hidden sm:block">
            Remmen
          </Link>
          <Link href="/categorie/filters" className="text-sm text-gray-600 hover:text-black hidden sm:block">
            Filters
          </Link>
          <Link href="/categorie/banden" className="text-sm text-gray-600 hover:text-black hidden sm:block">
            Banden
          </Link>
          <Link href="/winkelwagen" className="text-sm text-gray-600 hover:text-black flex items-center gap-1">
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Winkelwagen</span>
            {count > 0 && (
              <span className="ml-1 bg-gray-900 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <Link href="/admin" className="text-sm text-gray-600 hover:text-black">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
