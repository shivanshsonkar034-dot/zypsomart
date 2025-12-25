'use client';

import Link from 'next/link';
import { ShoppingCart, User, Package, Store, Phone, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { useCart } from '@/context/CartContext';
import { useState, useEffect } from 'react';
import { AppConfig } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/config';

export function CustomerHeader() {
  const { cartCount } = useCart();
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    try {
      const storedConfig = localStorage.getItem('zypsomart-config');
      if (storedConfig) {
        setConfig(JSON.parse(storedConfig));
      }
    } catch (error) {
      console.error("Failed to load config from localStorage", error);
    }
  }, []);

  return (
    <header className="bg-transparent pt-4">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary font-headline">
              <Store className="h-7 w-7" />
              <span>ZYPSO Mart</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon">
              <a href={`tel:${config.adminPhoneNumber}`} aria-label="Contact Support">
                  <Phone className="h-6 w-6" />
              </a>
            </Button>
            <Button asChild variant="ghost" size="icon">
                <Link href="/profile" aria-label="My Profile">
                    <User className="h-6 w-6" />
                </Link>
            </Button>
            <Button asChild variant="ghost" size="icon">
                <Link href="/orders" aria-label="My Orders">
                    <Package className="h-6 w-6" />
                </Link>
            </Button>
             <Button asChild variant="ghost" size="icon">
                <Link href="/admin/login" aria-label="Admin Panel">
                    <Shield className="h-6 w-6" />
                </Link>
            </Button>
            <Button asChild variant="ghost" size="icon">
              <Link href="/cart" aria-label={`Shopping cart with ${cartCount} items`}>
                <div className="relative">
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {cartCount}
                    </span>
                  )}
                </div>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
