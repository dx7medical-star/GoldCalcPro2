import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { LayoutDashboard, Users, History, Menu, X, ChevronLeft, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/users', icon: Users, label: 'Foydalanuvchilar' },
  { path: '/admin/history', icon: History, label: 'Hisob-kitob tarixi' },
];

export default function AdminLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => { setUser(u); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 bg-card rounded-2xl border border-border max-w-sm">
          <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔒</span>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">Kirish taqiqlangan</h1>
          <p className="text-sm text-muted-foreground mb-4">Faqat adminlar kirishi mumkin.</p>
          <Link to="/">
            <Button variant="outline" className="w-full">← Ilovaga qaytish</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isActive = (path) => path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground font-bold text-xs">A</span>
          </div>
          <div>
            <p className="text-sm font-bold text-sidebar-foreground leading-tight">Admin Paneli</p>
            <p className="text-xs text-muted-foreground">XAUUSD Gold</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
              ${isActive(item.path)
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-sidebar-foreground hover:bg-sidebar-accent'
              }
            `}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <Link to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <ArrowLeft className="w-4 h-4 shrink-0" />
          Ilovaga qaytish
        </Link>
        <p className="text-xs text-muted-foreground text-center">{user.email}</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Mobile sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-sidebar z-50 transform transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="absolute top-4 right-4">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-sidebar border-r border-sidebar-border sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      <div className="flex-1 flex flex-col">
        {/* Mobile header — FIXED */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-b border-border"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="flex items-center px-4 py-2.5 relative min-h-[52px]">
            {/* Left: back arrow */}
            <button
              onClick={() => window.history.back()}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 active:opacity-60 transition-opacity"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            {/* Center title */}
            <div className="absolute left-0 right-0 flex justify-center pointer-events-none">
              <span className="text-sm font-semibold text-foreground">
                {location.pathname === '/admin' ? 'Dashboard' : location.pathname === '/admin/users' ? 'Foydalanuvchilar' : 'Hisob-kitob tarixi'}
              </span>
            </div>
            {/* Right: hamburger for sidebar */}
            <button onClick={() => setMobileOpen(true)} className="ml-auto w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 active:opacity-60 transition-opacity">
              <Menu className="w-4 h-4 text-foreground" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8"
          style={{ paddingTop: 'calc(env(safe-area-inset-top) + 52px + 1rem)' }}
        >
          <div className="max-w-4xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}