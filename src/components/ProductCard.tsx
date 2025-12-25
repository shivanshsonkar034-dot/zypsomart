'use client';

import Image from 'next/image';
import { Product } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { useCart } from '@/context/CartContext';
import { Plus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const discountedPrice = product.price * (1 - product.discount / 100);

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg h-full flex flex-col border-none bg-card group">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          data-ai-hint={product.name.split(' ').slice(0, 2).join(' ').toLowerCase()}
        />
        {product.discount > 0 && (
          <Badge variant="destructive" className="absolute top-2 left-2">
            {product.discount}% OFF
          </Badge>
        )}
         {!product.isAvailable || product.stock === 0 ? (
          <Badge variant="secondary" className="absolute top-2 right-2">
            Out of Stock
          </Badge>
        ) : null}
      </div>
      <CardContent className="p-2 flex-grow flex flex-col">
        <p className="text-sm text-muted-foreground mt-2">{product.category}</p>
        <h3 className="text-base font-semibold text-foreground truncate" title={product.name}>
          {product.name}
        </h3>
        <div className="mt-2 flex-grow flex items-center justify-between">
          {product.discount > 0 ? (
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-bold text-primary">Rs.{discountedPrice.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground line-through">Rs.{product.price.toFixed(2)}</p>
            </div>
          ) : (
            <p className="text-lg font-bold text-primary">Rs.{product.price.toFixed(2)}</p>
          )}
           <Button 
            size="icon"
            className="rounded-full h-9 w-9"
            onClick={() => addToCart(product.id, product)}
            disabled={!product.isAvailable || product.stock === 0}
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
