export type Category =
  | 'Vegetables'
  | 'Fruits'
  | 'Dairy'
  | 'Grains & Pulses'
  | 'Snacks'
  | 'Beverages';

export const categories: Category[] = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Grains & Pulses',
  'Snacks',
  'Beverages',
];

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  discount: number;
  stock: number;
  imageUrl: string;
  isAvailable: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type Order = {
  id:string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  items: (Product & { quantity: number })[];
  totalAmount: number;
  deliveryCharge: number;
  orderDate: string;
  status: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';
};

export type AppConfig = {
    deliveryCharge: number;
    adminPhoneNumber: string;
}

export type CustomerProfile = {
  customerName: string;
  customerMobile: string;
  customerAddress: string;
}
