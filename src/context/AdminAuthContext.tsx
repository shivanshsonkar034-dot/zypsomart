'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_CONFIG } from '@/lib/config';
import { useToast } from '@/hooks/use-toast';
import { AppConfig } from '@/lib/types';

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
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const router = useRouter();
  const { toast } = useToast();
  
  const loadConfig = useCallback(() => {
    try {
      const storedConfig = localStorage.getItem('zypsomart-config');
      if (storedConfig) {
        setConfig(JSON.parse(storedConfig));
      } else {
        setConfig(DEFAULT_CONFIG);
      }
    } catch(e) {
      console.error("Failed to load config", e);
      setConfig(DEFAULT_CONFIG);
    }
  }, []);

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
    loadConfig();
    window.addEventListener('storage', loadConfig);
    return () => window.removeEventListener('storage', loadConfig);
  }, [loadConfig]);

  const login = (code: string) => {
    if (code === config.adminSecretCode) {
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
