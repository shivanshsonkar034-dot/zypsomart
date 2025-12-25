'use client';

import Image from 'next/image';
import { Product } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const discountedPrice = product.price * (1 - product.discount / 100);

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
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
      <CardContent className="p-4 flex-grow flex flex-col">
        <h3 className="text-lg font-semibold font-headline truncate" title={product.name}>
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <div className="mt-2 flex-grow">
          {product.discount > 0 ? (
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold text-primary">₹{discountedPrice.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground line-through">₹{product.price.toFixed(2)}</p>
            </div>
          ) : (
            <p className="text-xl font-bold text-primary">₹{product.price.toFixed(2)}</p>
          )}
        </div>
        <Button 
          className="mt-4 w-full" 
          onClick={() => addToCart(product.id, product)}
          disabled={!product.isAvailable || product.stock === 0}
        >
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );
}
