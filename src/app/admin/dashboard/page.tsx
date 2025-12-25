'use client';

import { useAdminAuth } from '@/context/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Package, ListOrdered, Settings, AppWindow } from 'lucide-react';
import ProductsTab from './ProductsTab';
import OrdersTab from './OrdersTab';
import SettingsTab from './SettingsTab';
import CategoriesTab from './CategoriesTab';

export default function AdminDashboardPage() {
  const { logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="bg-card shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold text-primary font-headline">Admin Dashboard</h1>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Tabs defaultValue="products">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders">
              <ListOrdered className="mr-2 h-4 w-4" />
              Orders
            </TabsTrigger>
             <TabsTrigger value="categories">
              <AppWindow className="mr-2 h-4 w-4" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="products">
            <ProductsTab />
          </TabsContent>
          <TabsContent value="orders">
            <OrdersTab />
          </TabsContent>
           <TabsContent value="categories">
            <CategoriesTab />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
