'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { ProductWithDetails } from '@/types/database';
import { ShoppingCart, Check } from 'lucide-react';

interface AddToCartButtonProps {
  product: ProductWithDetails;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  function handleAdd() {
    addItem({
      product_id: product.id,
      sku: product.sku,
      title: product.title,
      quantity,
      unit_price_excl: product.price_sell,
      vat_rate: product.vat_rate,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (product.stock_quantity <= 0) {
    return (
      <Button size="lg" disabled className="w-full sm:w-auto bg-zinc-800 text-zinc-500">
        Niet op voorraad
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center border border-white/20 rounded-xl bg-white/5">
        <button
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="px-4 py-3 hover:bg-white/10 text-white transition-colors"
          aria-label="Verminder"
        >
          −
        </button>
        <span className="px-4 py-3 min-w-[3rem] text-center text-white font-semibold">{quantity}</span>
        <button
          onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
          className="px-4 py-3 hover:bg-white/10 text-white transition-colors"
          aria-label="Verhoog"
        >
          +
        </button>
      </div>
      <Button
        size="lg"
        onClick={handleAdd}
        className={`transition-all duration-300 ${
          added
            ? 'bg-green-600 hover:bg-green-600 text-white'
            : 'bg-[#c8102e] hover:bg-[#a00d24] text-black hover:scale-105'
        }`}
      >
        {added ? (
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4" /> Toegevoegd
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" /> In winkelwagen
          </span>
        )}
      </Button>
    </div>
  );
}
