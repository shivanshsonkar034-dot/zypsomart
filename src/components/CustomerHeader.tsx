'use client';

import Link from 'next/link';
import { ShoppingCart, Search, UserCog, Package, User, Phone } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useCart } from '@/context/CartContext';
import { useState, useEffect } from 'react';
import type { AppConfig } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/config';

type CustomerHeaderProps = {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
};

export function CustomerHeader({ searchTerm, setSearchTerm }: CustomerHeaderProps) {
  const { cartCount } = useCart();
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const loadConfig = () => {
      try {
        const storedConfig = localStorage.getItem('zypsomart-config');
        if (storedConfig) {
          setConfig(JSON.parse(storedConfig));
        } else {
          setConfig(DEFAULT_CONFIG);
        }
      } catch (error) {
        console.error("Failed to load config from localStorage", error);
        setConfig(DEFAULT_CONFIG);
      }
    }
    
    loadConfig();

    window.addEventListener('storage', loadConfig);

    return () => {
      window.removeEventListener('storage', loadConfig);
    }

  }, []);

  return (
    <header className="bg-card shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-primary font-headline">
              ZYPSO SmartMart
            </Link>
          </div>

          <div className="hidden md:block flex-1 max-w-xl mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for products..."
                className="w-full pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isMounted && (
              <Button asChild variant="ghost" size="icon">
                  <Link href={`tel:${config.adminPhoneNumber}`} aria-label="Contact Support">
                      <Phone className="h-6 w-6" />
                  </Link>
              </Button>
            )}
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
              <Link href="/admin/login" aria-label="Admin Login">
                 <UserCog className="h-6 w-6" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon">
              <Link href="/cart" aria-label={`Shopping cart with ${cartCount} items`}>
                <div className="relative">
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">
                      {cartCount}
                    </span>
                  )}
                </div>
              </Link>
            </Button>
          </div>
        </div>
        <div className="md:hidden pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for products..."
              className="w-full pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
