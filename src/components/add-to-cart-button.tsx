'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { ProductWithDetails } from '@/types/database';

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
      <Button size="lg" disabled className="w-full sm:w-auto">
        Niet op voorraad
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center border rounded-lg">
        <button
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="px-3 py-2 hover:bg-gray-100"
          aria-label="Verminder"
        >
          −
        </button>
        <span className="px-3 py-2 min-w-[3rem] text-center">{quantity}</span>
        <button
          onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
          className="px-3 py-2 hover:bg-gray-100"
          aria-label="Verhoog"
        >
          +
        </button>
      </div>
      <Button size="lg" onClick={handleAdd} className={added ? 'bg-green-600 hover:bg-green-600' : ''}>
        {added ? 'Toegevoegd!' : 'In winkelwagen'}
      </Button>
    </div>
  );
}
