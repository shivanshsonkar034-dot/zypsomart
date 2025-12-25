import type { Product, Category } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || 'https://picsum.photos/seed/placeholder/400/300';

const initialProducts: Omit<Product, 'id' | 'imageUrl' | 'isAvailable' | 'stock'>[] = [
  // Vegetables
  { name: 'Potato', category: 'Vegetables', price: 30, discount: 5 },
  { name: 'Onion', category: 'Vegetables', price: 40, discount: 0 },
  { name: 'Tomato', category: 'Vegetables', price: 50, discount: 10 },
  { name: 'Carrot', category: 'Vegetables', price: 60, discount: 0 },
  { name: 'Cabbage', category: 'Vegetables', price: 25, discount: 0 },
  { name: 'Cauliflower', category: 'Vegetables', price: 35, discount: 5 },
  { name: 'Spinach', category: 'Vegetables', price: 20, discount: 0 },
  { name: 'Green Peas', category: 'Vegetables', price: 80, discount: 15 },

  // Fruits
  { name: 'Apple', category: 'Fruits', price: 120, discount: 10 },
  { name: 'Banana', category: 'Fruits', price: 50, discount: 0 },
  { name: 'Orange', category: 'Fruits', price: 80, discount: 5 },
  { name: 'Mango', category: 'Fruits', price: 150, discount: 20 },
  { name: 'Grapes', category: 'Fruits', price: 100, discount: 0 },
  { name: 'Papaya', category: 'Fruits', price: 40, discount: 0 },
  { name: 'Pomegranate', category: 'Fruits', price: 130, discount: 10 },

  // Dairy
  { name: 'Milk', category: 'Dairy', price: 60, discount: 0 },
  { name: 'Curd', category: 'Dairy', price: 40, discount: 0 },
  { name: 'Butter', category: 'Dairy', price: 110, discount: 5 },
  { name: 'Paneer', category: 'Dairy', price: 200, discount: 10 },
  { name: 'Cheese', category: 'Dairy', price: 250, discount: 15 },
  { name: 'Ghee', category: 'Dairy', price: 500, discount: 5 },

  // Grains & Pulses
  { name: 'Rice', category: 'Grains & Pulses', price: 80, discount: 0 },
  { name: 'Wheat Flour', category: 'Grains & Pulses', price: 45, discount: 0 },
  { name: 'Sugar', category: 'Grains & Pulses', price: 50, discount: 0 },
  { name: 'Salt', category: 'Grains & Pulses', price: 20, discount: 0 },
  { name: 'Toor Dal', category: 'Grains & Pulses', price: 140, discount: 10 },
  { name: 'Chana Dal', category: 'Grains & Pulses', price: 90, discount: 5 },
  { name: 'Moong Dal', category: 'Grains & Pulses', price: 120, discount: 0 },

  // Snacks
  { name: 'Biscuits', category: 'Snacks', price: 30, discount: 5 },
  { name: 'Namkeen', category: 'Snacks', price: 50, discount: 0 },
  { name: 'Chips', category: 'Snacks', price: 20, discount: 0 },
  { name: 'Chocolate', category: 'Snacks', price: 100, discount: 15 },
  { name: 'Instant Noodles', category: 'Snacks', price: 25, discount: 0 },
  
  // Beverages
  { name: 'Tea', category: 'Beverages', price: 150, discount: 10 },
  { name: 'Coffee', category: 'Beverages', price: 200, discount: 5 },
  { name: 'Soft Drink', category: 'Beverages', price: 40, discount: 0 },
  { name: 'Fruit Juice', category: 'Beverages', price: 90, discount: 10 },
  { name: 'Packaged Water', category: 'Beverages', price: 20, discount: 0 },
];

export function getInitialProducts(): Product[] {
  return initialProducts.map(p => {
    const id = p.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
    return {
      ...p,
      id,
      imageUrl: findImage(id),
      isAvailable: true,
      stock: Math.floor(Math.random() * 100) + 10,
    }
  });
}
