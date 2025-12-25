'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const [code, setCode] = useState('');
  const { login } = useAdminAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(code);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary font-headline">ZYPSO SmartMart</h1>
        <p className="text-muted-foreground text-lg mt-2">Admin Panel</p>
      </div>
      
      <form onSubmit={handleSubmit} className="w-full max-w-xs">
        <div className="relative w-48 h-48 mx-auto mb-8 group">
          <div className="absolute inset-0 bg-card rounded-full border-2 border-dashed border-primary/50 group-focus-within:border-primary group-focus-within:animate-spin-slow transition-all duration-300"></div>
          <div className="absolute inset-2 bg-background rounded-full"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Lock className="w-8 h-8 text-primary/70 mb-2 transition-transform duration-300 group-focus-within:scale-110" />
            <Input
              id="secret-code"
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Secret Code"
              className="w-32 text-center bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground"
              autoFocus
            />
          </div>
        </div>

        <Button type="submit" className="w-full">
          Unlock Dashboard
        </Button>
      </form>
      <style jsx>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 10s linear infinite;
        }
      `}</style>
    </div>
  );
}
