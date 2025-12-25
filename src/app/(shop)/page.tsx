'use client';

import { useState, useEffect, useMemo } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { CustomerHeader } from '@/components/CustomerHeader';
import { getInitialProducts } from '@/lib/data';
import type { Product, Category } from '@/lib/types';
import { defaultCategories } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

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
    <div className="flex flex-col min-h-screen">
      <CustomerHeader searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold font-headline mb-4">Categories</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === 'All' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </Button>
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold font-headline mb-4">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h2>
          {isLoading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex flex-col space-y-3">
                        <Skeleton className="h-[200px] w-full rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-[200px]" />
                            <Skeleton className="h-4 w-[150px]" />
                        </div>
                    </div>
                ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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
      <footer className="bg-card-foreground text-primary-foreground py-4 mt-auto">
        <div className="container mx-auto text-center text-sm">
          &copy; {new Date().getFullYear()} ZYPSO SmartMart. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
