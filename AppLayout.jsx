import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import BottomTabBar from './BottomTabBar';
import PageTransition from './PageTransition';
import { ChevronLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import Footer from './Footer';

// Calculator pages that should show the footer (web only)
const FOOTER_PATHS = ['/sltprisk', '/sl-tp-dollar', '/profit-loss', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc'];

// Tab-root paths (no back button, these are navigated via bottom tabs)
const TAB_ROOTS = ['/profile', '/calculator', '/history', '/more', '/admin-home'];

// Calculator sub-pages (show back button, belong to Calculator tab)
const CALC_PATHS = ['/sltprisk', '/sl-tp-dollar', '/profit-loss', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc'];

// Admin sub-pages — now handled by AdminLayout, not AppLayout
const ADMIN_PATHS = [];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => { if (u?.role === 'admin') setIsAdmin(true); }).catch(() => {});
  }, []);

  const isChildRoute = CALC_PATHS.includes(location.pathname) || ADMIN_PATHS.includes(location.pathname);
  const isProfileTab = location.pathname === '/profile';

  const getMobileTitle = () => {
    if (location.pathname === '/profile')         return t('profile');
    if (location.pathname === '/calculator')      return t('tabCalculator');
    if (location.pathname === '/history')         return t('tabHistory');
    if (location.pathname === '/more')            return t('tabMore');
    if (location.pathname === '/admin-home')      return t('tabAdmin');
    if (location.pathname === '/admin')           return 'Dashboard';
    if (location.pathname === '/admin/users')     return 'Foydalanuvchilar';
    if (location.pathname === '/admin/history')   return 'Hisob-kitob tarixi';
    if (location.pathname === '/sltprisk' || CALC_PATHS.includes(location.pathname)) return t('tabCalculator');
    return 'XAUUSD Gold';
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar — desktop only */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile header — FIXED */}
        <header
          className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-b border-border"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          <div className="flex items-center px-4 py-2.5 relative min-h-[52px]">
            {/* Left */}
            {isChildRoute && !isProfileTab ? (
              <button
                onClick={() => navigate(-1)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 active:opacity-60 transition-opacity"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
            ) : isProfileTab ? (
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
                <span className="text-accent-foreground font-bold text-xs">Au</span>
              </div>
            ) : (
              <div className="w-8 shrink-0" />
            )}

            {/* Center title */}
            <div className="absolute left-0 right-0 flex justify-center pointer-events-none">
              <span className="text-sm font-semibold text-foreground">{getMobileTitle()}</span>
            </div>

            {/* Right spacer */}
            <div className="ml-auto w-8 shrink-0" />
          </div>
        </header>

        {/* Spacer for fixed header — mobile only */}
        <div className="lg:hidden" style={{ height: 'calc(env(safe-area-inset-top) + 52px)' }} />

        {/* Main content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-28 lg:pb-8">
          <div className="max-w-5xl mx-auto">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>

        {/* Footer — desktop only, calculator pages only */}
        {FOOTER_PATHS.includes(location.pathname) && <Footer />}
      </div>

      {/* Bottom tab bar — mobile only */}
      <BottomTabBar />
    </div>
  );
}