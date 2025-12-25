'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { CustomerProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const profileSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerMobile: z.string().regex(/^\d{10}$/, 'Must be a valid 10-digit mobile number'),
  customerAddress: z.string().min(10, 'Address must be at least 10 characters'),
});

export default function ProfilePage() {
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      customerName: '',
      customerMobile: '',
      customerAddress: '',
    },
  });

  useEffect(() => {
    setIsMounted(true);
    try {
      const storedProfile = localStorage.getItem('zypsomart-customer-profile');
      if (storedProfile) {
        form.reset(JSON.parse(storedProfile));
      }
    } catch (error) {
      console.error("Failed to load profile from localStorage", error);
      toast({ title: "Load Failed", description: "Could not load your saved details.", variant: "destructive" });
    }
  }, [form, toast]);

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    try {
      localStorage.setItem('zypsomart-customer-profile', JSON.stringify(values));
      toast({
        title: 'Profile Updated',
        description: 'Your details have been saved successfully.',
      });
    } catch (error) {
      console.error("Failed to save profile", error);
      toast({
        title: 'Save Failed',
        description: 'Could not save your details. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (!isMounted) {
    return <div className="text-center py-10">Loading your profile...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/" className="text-2xl font-bold text-primary font-headline">
            ZYPSO SmartMart
          </Link>
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>My Profile</CardTitle>
            <CardDescription>Manage your saved delivery information.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
