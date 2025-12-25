'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCart } from '@/context/CartContext';
import type { Product, Order, AppConfig, CustomerProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { DEFAULT_CONFIG } from '@/lib/config';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerMobile: z.string().regex(/^\d{10}$/, 'Must be a valid 10-digit mobile number'),
  customerAddress: z.string().min(10, 'Address must be at least 10 characters'),
  saveDetails: z.boolean().default(false),
});

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerMobile: '',
      customerAddress: '',
      saveDetails: false,
    },
  });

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
      const storedProfile = localStorage.getItem('zypsomart-customer-profile');
      if (storedProfile) {
        const profile: CustomerProfile = JSON.parse(storedProfile);
        setCustomerProfile(profile);
        form.reset({
            customerName: profile.customerName,
            customerMobile: profile.customerMobile,
            customerAddress: profile.customerAddress,
            saveDetails: true,
        });
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, [form]);

  const cartDetails = cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const subTotal = cartDetails.reduce((total, item) => {
    if (item.product) {
      const discountedPrice = item.product.price * (1 - item.product.discount / 100);
      return total + discountedPrice * item.quantity;
    }
    return total;
  }, 0);

  const totalAmount = subTotal + config.deliveryCharge;
  
  const onSubmit = (values: z.infer<typeof checkoutSchema>) => {
    if (cartItems.length === 0) {
      toast({ title: "Your cart is empty", variant: "destructive" });
      router.push('/');
      return;
    }

    const newOrder: Order = {
      id: new Date().getTime().toString(),
      customerName: values.customerName,
      customerMobile: values.customerMobile,
      customerAddress: values.customerAddress,
      items: cartDetails.map(({ product, quantity }) => ({ ...product!, quantity })),
      totalAmount,
      deliveryCharge: config.deliveryCharge,
      orderDate: new Date().toISOString(),
      status: 'Pending',
    };
    
    try {
      if(values.saveDetails) {
        const profile: CustomerProfile = {
            customerName: values.customerName,
            customerMobile: values.customerMobile,
            customerAddress: values.customerAddress,
        }
        localStorage.setItem('zypsomart-customer-profile', JSON.stringify(profile));
      } else {
        localStorage.removeItem('zypsomart-customer-profile');
      }

      const existingOrders: Order[] = JSON.parse(localStorage.getItem('zypsomart-orders') || '[]');
      const updatedOrders = [...existingOrders, newOrder];
      localStorage.setItem('zypsomart-orders', JSON.stringify(updatedOrders));
      
      window.dispatchEvent(new StorageEvent('storage', {
          key: 'zypsomart-orders',
          newValue: JSON.stringify(updatedOrders),
      }));

      clearCart();
      router.push('/order-success');
    } catch (error) {
        console.error("Failed to save order", error);
        toast({ title: "Order failed", description: "Could not save your order. Please try again.", variant: "destructive" });
    }
  };
  
  if(products.length > 0 && cartItems.length === 0){
      router.push('/');
      return null;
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
        <h1 className="text-3xl font-bold mb-8 font-headline">Checkout</h1>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerMobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile Number</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="9876543210" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123, Green Valley, Meadowshire" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="saveDetails"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-6">
                      <div className="space-y-0.5">
                        <FormLabel>Save my details</FormLabel>
                        <p className="text-sm text-muted-foreground">For a faster checkout next time.</p>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    {cartDetails.map(({ product, quantity }) => product && (
                      <div key={product.id} className="flex justify-between">
                        <span>{product.name} x {quantity}</span>
                        <span>Rs.{(product.price * (1 - product.discount / 100) * quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                   <hr className="my-2"/>
                   <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>Rs.{subTotal.toFixed(2)}</span>
                    </div>
                  <div className="flex justify-between text-sm">
                    <span>Delivery Charges</span>
                    <span>Rs.{config.deliveryCharge.toFixed(2)}</span>
                  </div>
                  <hr className="my-2"/>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>Rs.{totalAmount.toFixed(2)}</span>
                  </div>
                  <Button type="submit" className="w-full mt-6" size="lg" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
}
