'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { ProductWithDetails } from '@/types/database';
import { ShoppingCart, Check, Plus } from 'lucide-react';

interface QuickAddButtonProps {
  product: ProductWithDetails;
}

export function QuickAddButton({ product }: QuickAddButtonProps) {
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  if (product.stock_quantity <= 0) {
    return (
      <Button
        size="sm"
        disabled
        className="w-full bg-zinc-800 text-zinc-500 cursor-not-allowed"
      >
        Niet op voorraad
      </Button>
    );
  }

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      product_id: product.id,
      sku: product.sku,
      title: product.title,
      quantity: 1,
      unit_price_excl: product.price_sell,
      vat_rate: product.vat_rate,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <Button
      size="sm"
      onClick={handleClick}
      className={`w-full transition-all duration-200 ${
        added
          ? 'bg-green-600 hover:bg-green-600 text-white'
          : 'bg-[#c8102e] hover:bg-[#a00d24] text-white'
      }`}
    >
      {added ? (
        <span className="flex items-center justify-center gap-1.5">
          <Check className="w-3.5 h-3.5" /> Toegevoegd
        </span>
      ) : (
        <span className="flex items-center justify-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> In winkelwagen
        </span>
      )}
    </Button>
  );
}
