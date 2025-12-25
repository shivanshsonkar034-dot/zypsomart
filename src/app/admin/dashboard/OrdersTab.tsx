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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function OrdersTab() {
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
    
    // The 'storage' event listener is crucial for real-time updates.
    // It detects when an order is placed in another tab/window.
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'zypsomart-orders' && event.newValue) {
        const oldOrderCount = orders.length;
        const newOrders: Order[] = JSON.parse(event.newValue);
        if (newOrders.length > oldOrderCount) {
          try {
            // This is where the order notification sound is played.
            // Place your 'order-alert.mp3' file in the '/public' directory.
            const audio = new Audio('/order-alert.mp3');
            audio.play().catch(e => console.error("Audio play failed", e));
            toast({
              title: "New Order Received!",
              description: "A customer has placed a new order.",
            });
          } catch(e) {
            console.error("Failed to play notification sound.", e);
          }
        }
        loadOrders();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadOrders, orders.length, toast]);

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('zypsomart-orders', JSON.stringify(updatedOrders));
    toast({ title: "Order status updated." });
  };
  
  if (!isMounted) return <div>Loading orders...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Orders</CardTitle>
        <CardDescription>View and manage all incoming orders.</CardDescription>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No orders yet.</p>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {orders.map(order => (
              <AccordionItem value={order.id} key={order.id}>
                <AccordionTrigger>
                  <div className="flex justify-between w-full pr-4 items-center">
                    <div className="text-left">
                        <p className="font-semibold">Order #{order.id}</p>
                        <p className="text-sm text-muted-foreground">{order.customerName}</p>
                    </div>
                     <p className="text-sm text-muted-foreground hidden md:block">{new Date(order.orderDate).toLocaleString()}</p>
                    <p className="font-semibold">Rs.{order.totalAmount.toFixed(2)}</p>
                    <Badge variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'}>
                      {order.status}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 bg-muted/50 rounded-md">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div><strong>Customer:</strong> {order.customerName}</div>
                        <div><strong>Mobile:</strong> {order.customerMobile}</div>
                        <div><strong>Address:</strong> {order.customerAddress}</div>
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
                      </TableBody>
                    </Table>
                    <div className="mt-4 flex justify-end items-center gap-4">
                        <p className="font-semibold">Update Status:</p>
                        <Select
                            value={order.status}
                            onValueChange={(value: Order['status']) => handleStatusChange(order.id, value)}
                        >
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Set status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="Confirmed">Confirmed</SelectItem>
                                <SelectItem value="Delivered">Delivered</SelectItem>
                                <SelectItem value="Cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
