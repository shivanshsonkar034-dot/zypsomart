'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Order } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { PackageSearch } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  const loadOrders = useCallback(() => {
    try {
        const storedOrders = localStorage.getItem('zypsomart-orders');
        if (storedOrders) {
            const parsedOrders: Order[] = JSON.parse(storedOrders);
            setOrders(parsedOrders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));
        }
    } catch(e) {
        console.error("Failed to load orders", e)
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    loadOrders();
    
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'zypsomart-orders') {
        loadOrders();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadOrders]);

  const handleCancelOrder = (orderId: string) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: 'Cancelled' as const } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('zypsomart-orders', JSON.stringify(updatedOrders));
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'zypsomart-orders',
        newValue: JSON.stringify(updatedOrders),
    }));
    toast({ title: "Order Cancelled", description: "Your order has been successfully cancelled." });
  };
  
  if (!isMounted) return <div className="text-center py-10">Loading your orders...</div>;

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
            <Card>
            <CardHeader>
                <CardTitle>My Orders</CardTitle>
                <CardDescription>Track and manage your orders here.</CardDescription>
            </CardHeader>
            <CardContent>
                {orders.length === 0 ? (
                <div className="text-center py-16">
                    <PackageSearch className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">You haven't placed any orders yet.</h3>
                    <p className="text-muted-foreground mb-6">Start shopping to see your orders here.</p>
                    <Button asChild>
                        <Link href="/">Browse Products</Link>
                    </Button>
                </div>
                ) : (
                <Accordion type="single" collapsible className="w-full">
                    {orders.map(order => (
                    <AccordionItem value={order.id} key={order.id}>
                        <AccordionTrigger>
                        <div className="flex justify-between w-full pr-4 items-center">
                            <div className="text-left">
                                <p className="font-semibold">Order #{order.id}</p>
                                <p className="text-sm text-muted-foreground">{new Date(order.orderDate).toLocaleDateString()}</p>
                            </div>
                            <p className="font-semibold hidden md:block">Rs.{order.totalAmount.toFixed(2)}</p>
                            <Badge variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'}>
                            {order.status}
                            </Badge>
                        </div>
                        </AccordionTrigger>
                        <AccordionContent>
                        <div className="p-4 bg-muted/50 rounded-md">
                            <div className="mb-4">
                                <p><strong>Address:</strong> {order.customerAddress}</p>
                            </div>
                            <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Item</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {order.items.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell className="text-right">Rs.{(item.price * (1-item.discount/100)).toFixed(2)}</TableCell>
                                </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={2} className="text-right font-medium">Delivery Charge</TableCell>
                                    <TableCell className="text-right font-medium">Rs.{order.deliveryCharge.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell colSpan={2} className="text-right font-bold text-base">Total</TableCell>
                                    <TableCell className="text-right font-bold text-base">Rs.{order.totalAmount.toFixed(2)}</TableCell>
                                </TableRow>
                            </TableBody>
                            </Table>
                            {order.status === 'Pending' && (
                            <div className="mt-4 flex justify-end">
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive">Cancel Order</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure you want to cancel this order?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                        This action cannot be undone. You will have to place a new order if you change your mind.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Keep Order</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleCancelOrder(order.id)}>
                                        Yes, Cancel Order
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                            )}
                        </div>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
                )}
            </CardContent>
            </Card>
        </main>
    </div>
  );
}
