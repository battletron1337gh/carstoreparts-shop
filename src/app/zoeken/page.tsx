import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { SearchBar } from '@/components/search-bar';
import { ChevronRight, SearchX } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Zoekresultaten — CarStore Parts',
};

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchResultsPage({ searchParams }: Props) {
  const { q = '' } = await searchParams;
  const query = q.trim();

  if (!query || query.length < 2) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white">
        <Header />
        <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-6">Zoeken</h1>
            <SearchBar variant="hero" />
            <p className="text-zinc-500 mt-6">Voer een zoekterm in van minimaal 2 tekens.</p>
          </div>
        </main>
      </div>
    );
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'https://carstoreparts.nl'}/api/search?q=${encodeURIComponent(query)}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
  }

  const data = await res.json();
  const results = data.results || [];

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-zinc-300">Zoeken</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Zoekresultaten voor &quot;{query}&quot;
        </h1>
        <p className="text-zinc-400 mb-8">
          {results.length} {results.length === 1 ? 'resultaat' : 'resultaten'} gevonden
        </p>

        <div className="max-w-2xl mb-10">
          <SearchBar variant="compact" />
        </div>

        {results.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-16 text-center text-zinc-500 bg-white/[0.02]">
            <SearchX className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-xl mb-2">Geen resultaten gevonden</p>
            <p className="text-sm">Probeer een ander OEM-nummer, artikelnummer of zoekterm.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
      <footer className="border-t border-white/10 py-8 bg-black">
        <div className="container mx-auto px-4 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} CarStore Parts
        </div>
      </footer>
    </div>
  );
}
