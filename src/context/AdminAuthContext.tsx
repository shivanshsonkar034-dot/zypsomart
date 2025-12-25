'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ADMIN_SECRET_CODE } from '@/lib/config';
import { useToast } from '@/hooks/use-toast';

interface AdminAuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (code: string) => boolean;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedAuth = sessionStorage.getItem('zypsomart-admin-auth');
      if (storedAuth === 'true') {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Could not access sessionStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (code: string) => {
    if (code === ADMIN_SECRET_CODE) {
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('zypsomart-admin-auth', 'true');
      } catch (error) {
        console.error('Could not access sessionStorage:', error);
        toast({
          title: 'Login failed',
          description: 'Could not save session. Please enable cookies/session storage.',
          variant: 'destructive',
        });
      }
      router.push('/admin/dashboard');
      return true;
    } else {
      toast({
        title: 'Login Failed',
        description: 'The secret code is incorrect.',
        variant: 'destructive',
      });
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('zypsomart-admin-auth');
    } catch (error) {
      console.error('Could not access sessionStorage:', error);
    }
    router.push('/admin/login');
  };

  const value = { isAuthenticated, isLoading, login, logout };

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}
