'use client';

import { useState, useEffect, useMemo } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { CustomerHeader } from '@/components/CustomerHeader';
import { getInitialProducts } from '@/lib/data';
import type { Product, Category } from '@/lib/types';
import { defaultCategories } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

  useEffect(() => {
    try {
      let storedProducts = localStorage.getItem('zypsomart-products');
      if (!storedProducts) {
        const initialProducts = getInitialProducts();
        storedProducts = JSON.stringify(initialProducts);
        localStorage.setItem('zypsomart-products', storedProducts);
      }
      setProducts(JSON.parse(storedProducts));

      const storedCategories = localStorage.getItem('zypsomart-categories');
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        localStorage.setItem('zypsomart-categories', JSON.stringify(defaultCategories));
      }

    } catch (error) {
      console.error("Failed to load/set data in localStorage", error);
      setProducts(getInitialProducts());
      setCategories(defaultCategories);
    } finally {
      setIsLoading(false);
    }
    
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'zypsomart-products' && e.newValue) {
            setProducts(JSON.parse(e.newValue));
        }
        if (e.key === 'zypsomart-categories' && e.newValue) {
            setCategories(JSON.parse(e.newValue));
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };

  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, searchTerm, selectedCategory]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="relative">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-20 blur-sm" 
            style={{backgroundImage: "url('https://images.unsplash.com/photo-1542838132-92c53300491e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxncm9jZXJ5fGVufDB8fHx8MTc2NjU4MjY4MXww&ixlib=rb-4.1.0&q=80&w=1080')"}}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background to-background"></div>
          <div className="relative z-10">
            <CustomerHeader />
            <main className="container mx-auto px-4 sm:px-6 lg:px-8">
              <section className="text-left my-8 md:my-12">
                  <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                      Fresh Grocery,
                      <br/>
                      <span className="text-primary">Delivered to You</span>
                  </h1>
                  <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
                      Experience the freshest produce and daily essentials delivered right to your doorstep. Quality guaranteed.
                  </p>
              </section>
            </main>
          </div>
      </div>
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8">

        <div className="my-8">
          <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search vegetables, fruits, dairy..."
                className="w-full pl-12 pr-4 py-6 rounded-full bg-card border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
        </div>
        
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            <Button
              variant={selectedCategory === 'All' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('All')}
              className="rounded-full px-6 py-2 text-base"
            >
              All
            </Button>
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full px-6 py-2 text-base"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        <div>
          {isLoading ? (
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex flex-col space-y-3">
                        <Skeleton className="h-[200px] w-full rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-[150px]" />
                            <Skeleton className="h-4 w-[100px]" />
                        </div>
                    </div>
                ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground">No products found.</p>
            </div>
          )}
        </div>
      </main>
      <footer className="bg-card text-card-foreground py-6 mt-12">
        <div className="container mx-auto text-center text-sm">
          &copy; {new Date().getFullYear()} ZYPSO Mart. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
