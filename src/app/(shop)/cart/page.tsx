'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import type { Product, AppConfig } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { DEFAULT_CONFIG } from '@/lib/config';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartCount } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('zypsomart-products');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      }
       const storedConfig = localStorage.getItem('zypsomart-config');
      if (storedConfig) {
        setConfig(JSON.parse(storedConfig));
      }
    } catch (error) {
      console.error("Failed to load from localStorage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cartDetails = cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const subtotal = cartDetails.reduce((total, item) => {
    if (item.product) {
      const discountedPrice = item.product.price * (1 - item.product.discount / 100);
      return total + discountedPrice * item.quantity;
    }
    return total;
  }, 0);

  const totalAmount = subtotal + config.deliveryCharge;

  if (isLoading) {
    return <div className="text-center py-10">Loading cart...</div>;
  }
  
  if (cartCount === 0) {
    return (
       <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] text-center">
            <ShoppingCart className="w-24 h-24 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Your Cart is Empty</h2>
            <p className="text-muted-foreground mb-6">Looks like you haven't added anything to your cart yet.</p>
            <Button asChild>
                <Link href="/">Start Shopping</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link href="/" className="text-2xl font-bold text-primary font-headline">
              ZYPSO Mart
            </Link>
        </div>
      </header>
    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8 font-headline">Your Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartDetails.map(({ product, quantity }) => product && (
            <Card key={product.id} className="flex items-center p-4">
              <div className="relative w-24 h-24 rounded-md overflow-hidden">
                <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
              </div>
              <div className="flex-grow ml-4">
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Rs.{(product.price * (1 - product.discount / 100)).toFixed(2)}
                  {product.discount > 0 && <span className="line-through ml-2">Rs.{product.price.toFixed(2)}</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(product.id, quantity - 1)}>
                  <Minus className="h-4 w-4" />
                </Button>
                <Input type="number" value={quantity} readOnly className="h-8 w-12 text-center" />
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(product.id, quantity + 1)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button variant="ghost" size="icon" className="ml-4" onClick={() => removeFromCart(product.id)}>
                <Trash2 className="h-5 w-5 text-destructive" />
              </Button>
            </Card>
          ))}
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs.{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span>Rs.{config.deliveryCharge.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total Amount</span>
                <span>Rs.{totalAmount.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="lg">
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
    </div>
  );
}
