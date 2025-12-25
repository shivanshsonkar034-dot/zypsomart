'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { AppConfig } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/config';

const settingsSchema = z.object({
  deliveryCharge: z.coerce.number().min(0, 'Delivery charge must be a positive number.'),
  adminPhoneNumber: z.string().regex(/^\d{10}$/, 'Must be a valid 10-digit mobile number'),
  adminSecretCode: z.string().min(6, 'Password must be at least 6 characters long.'),
});

export default function SettingsTab() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
        deliveryCharge: DEFAULT_CONFIG.deliveryCharge,
        adminPhoneNumber: DEFAULT_CONFIG.adminPhoneNumber,
        adminSecretCode: DEFAULT_CONFIG.adminSecretCode,
    }
  });
  
  useEffect(() => {
    setIsMounted(true);
    try {
      const storedConfig = localStorage.getItem('zypsomart-config');
      if (storedConfig) {
        const parsedConfig = JSON.parse(storedConfig);
        setConfig(parsedConfig);
        form.reset(parsedConfig);
      } else {
        localStorage.setItem('zypsomart-config', JSON.stringify(DEFAULT_CONFIG));
        setConfig(DEFAULT_CONFIG);
        form.reset(DEFAULT_CONFIG);
      }
    } catch (error) {
      console.error("Failed to load config from localStorage", error);
    }
  }, [form]);

  const onSubmit = (values: z.infer<typeof settingsSchema>) => {
    try {
      const newConfig = { ...config, ...values };
      localStorage.setItem('zypsomart-config', JSON.stringify(newConfig));
      setConfig(newConfig);
      window.dispatchEvent(new StorageEvent('storage', {
          key: 'zypsomart-config',
          newValue: JSON.stringify(newConfig),
      }));
      toast({
        title: 'Settings Saved',
        description: 'Your new settings have been applied.',
      });
    } catch (error) {
      console.error("Failed to save config", error);
      toast({
        title: 'Save Failed',
        description: 'Could not save your settings. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  if(!isMounted) return <div>Loading settings...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
        <CardDescription>Manage application-wide settings.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md">
            <FormField
              control={form.control}
              name="deliveryCharge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery Charge (Rs.)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="e.g., 40.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="adminPhoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="e.g., 9876543210" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="adminSecretCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Login Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Enter new password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>Save Settings</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
