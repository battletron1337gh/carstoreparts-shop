'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface SearchResult {
  id: string;
  title: string;
  sku: string;
  brand: string | null;
  price_sell: number;
  vat_rate: number;
  stock_quantity: number;
  category?: { name: string; slug: string } | null;
  oem_numbers?: { oem_number: string }[];
  article_numbers?: { article_number: string; supplier: string }[];
}

interface SearchBarProps {
  variant?: 'header' | 'hero' | 'compact';
}

export function SearchBar({ variant = 'header' }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) {
        performSearch(query);
      } else {
        setResults([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function performSearch(q: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length >= 2) {
      router.push(`/zoeken?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
    }
  }

  const isHero = variant === 'hero';
  const isCompact = variant === 'compact';

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div
          className={`flex items-center gap-2 rounded-2xl border transition-all focus-within:border-[#c8102e]/50 focus-within:ring-2 focus-within:ring-[#c8102e]/20 ${
            isHero
              ? 'bg-black/50 backdrop-blur-md border-white/20 p-2'
              : isCompact
              ? 'bg-white/5 border-white/10 p-1.5'
              : 'bg-white/5 border-white/10 p-1.5'
          }`}
        >
          <Search className={`text-zinc-500 ml-3 ${isHero ? 'w-5 h-5' : 'w-4 h-4'}`} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Zoek op OEM, artikelnummer, merk of product"
            className={`flex-1 bg-transparent text-white placeholder:text-zinc-500 outline-none ${
              isHero ? 'text-lg py-3 px-2' : 'text-sm py-2 px-2'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                inputRef.current?.focus();
              }}
              className="p-2 text-zinc-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={query.length < 2}
            className={`bg-[#c8102e] hover:bg-[#a00d24] disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold rounded-xl transition-colors ${
              isHero ? 'px-6 py-3' : 'px-4 py-2 text-sm'
            }`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Zoeken'}
          </button>
        </div>
      </form>

      {open && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
          {loading ? (
            <div className="p-6 text-center text-zinc-500">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
              Zoeken...
            </div>
          ) : results.length === 0 ? (
            <div className="p-4 text-zinc-500 text-sm">Geen resultaten voor &quot;{query}&quot;</div>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto">
                {results.slice(0, 6).map((product) => {
                  const priceIncl = product.price_sell * (1 + product.vat_rate / 100);
                  const matchNumber =
                    product.oem_numbers?.find((o) => o.oem_number.toLowerCase().includes(query.toLowerCase()))?.oem_number ||
                    product.article_numbers?.find((a) => a.article_number.toLowerCase().includes(query.toLowerCase()))?.article_number;

                  return (
                    <Link
                      key={product.id}
                      href={`/product/${product.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between p-4 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{product.title}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {product.brand} · {product.sku}
                          {matchNumber && <span className="text-[#c8102e] ml-2">{matchNumber}</span>}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-white">€ {priceIncl.toFixed(2)}</p>
                        <p className={`text-xs ${product.stock_quantity > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {product.stock_quantity > 0 ? 'Op voorraad' : 'Niet op voorraad'}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
              {results.length > 6 && (
                <Link
                  href={`/zoeken?q=${encodeURIComponent(query)}`}
                  onClick={() => setOpen(false)}
                  className="block p-3 text-center text-sm text-[#c8102e] hover:bg-white/5 border-t border-white/10"
                >
                  Alle {results.length} resultaten bekijken
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
