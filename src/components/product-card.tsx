'use client';

import Link from 'next/link';
import { Package } from 'lucide-react';
import { ProductWithDetails } from '@/types/database';
import { QuickAddButton } from './quick-add-button';

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const priceIncl = product.price_sell * (1 + product.vat_rate / 100);

  return (
    <Link
      href={`/product/${product.id}`}
      className="group relative rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden hover:border-[#c8102e]/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#c8102e]/5 flex flex-col"
    >
      <div className="aspect-square bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[#c8102e]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <Package className="w-14 h-14 text-zinc-600 group-hover:text-[#c8102e] group-hover:scale-110 transition-all duration-300" />
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-[#c8102e] font-medium mb-1 uppercase tracking-wider">
          {product.brand || 'Merkloos'}
        </p>
        <h3 className="font-semibold text-white mb-2 line-clamp-2 flex-1 group-hover:text-[#c8102e] transition-colors">
          {product.title}
        </h3>
        <p className="text-sm text-zinc-500 mb-3 font-mono">{product.sku}</p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold text-white">€ {priceIncl.toFixed(2)}</span>
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              product.stock_quantity > 0
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {product.stock_quantity > 0 ? 'Op voorraad' : 'Niet op voorraad'}
          </span>
        </div>
        <div className="mt-4 pt-4 border-t border-white/10">
          <QuickAddButton product={product} />
        </div>
      </div>
    </Link>
  );
}
