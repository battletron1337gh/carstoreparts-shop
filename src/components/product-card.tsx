import Link from 'next/link';
import { Package } from 'lucide-react';
import { ProductWithDetails } from '@/types/database';

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const priceIncl = product.price_sell * (1 + product.vat_rate / 100);

  return (
    <Link
      href={`/product/${product.id}`}
      className="group border rounded-lg overflow-hidden hover:shadow-md transition bg-white flex flex-col"
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        <Package className="w-12 h-12 text-gray-300 group-hover:text-gray-400 transition" />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-gray-500 mb-1">{product.brand || 'Merkloos'}</p>
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 flex-1">{product.title}</h3>
        <p className="text-sm text-gray-500 mb-3">{product.sku}</p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-lg font-bold">€ {priceIncl.toFixed(2)}</span>
          <span className={`text-xs px-2 py-1 rounded ${product.stock_quantity > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {product.stock_quantity > 0 ? 'Op voorraad' : 'Niet op voorraad'}
          </span>
        </div>
      </div>
    </Link>
  );
}
