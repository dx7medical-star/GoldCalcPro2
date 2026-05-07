import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { 
  Calculator, DollarSign, TrendingUp, Layers, 
  History, X, ChevronLeft,
  Globe, ShieldCheck, UserCircle, PieChart, BarChart2, Gauge,
  Sun, Moon
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import LangBottomSheet from '@/components/ui/LangBottomSheet';
import { useTheme } from '@/lib/ThemeContext';

const langLabels = { qq: "Qaraqalpaq", uz: "O'zbek", ru: "Русский", en: "English" };

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { t, lang, changeLang } = useI18n();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => { if (u?.role === 'admin') setIsAdmin(true); }).catch(() => {});
  }, []);

  const navItems = [
    { path: '/sltprisk', icon: Calculator, label: t('slTpRisk') },
    { path: '/sl-tp-dollar', icon: DollarSign, label: t('slTpDollar') },
    { path: '/profit-loss', icon: TrendingUp, label: t('profitLoss') },
    { path: '/lot-calc', icon: Layers, label: t('lotCalc') },
    { path: '/margin-calc', icon: PieChart, label: t('marginCalc') },
    { path: '/lot-margin-calc', icon: BarChart2, label: t('lotMarginCalc') },
    { path: '/leverage-calc', icon: Gauge, label: t('leverageCalc') },
    { path: '/history', icon: History, label: t('history') },
    { path: '/profile', icon: UserCircle, label: t('profile') },
    ...(isAdmin ? [{ path: '/admin', icon: ShieldCheck, label: t('adminPanel') }] : []),
  ];

  const isActive = (path) => location.pathname === path || (path === '/sltprisk' && location.pathname === '/');

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <span className="text-accent-foreground font-bold text-sm">Au</span>
          </div>
          {!collapsed && (
            <span className="font-bold text-sm text-sidebar-foreground leading-tight truncate">
              XAUUSD Gold
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
              ${isActive(item.path) 
                ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm' 
                : 'text-sidebar-foreground hover:bg-sidebar-accent'
              }
            `}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <span className="text-sm font-medium truncate">{item.label}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div className="p-3 border-t border-sidebar-border space-y-2">
        {!collapsed && (
          <div className="px-3 space-y-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-sidebar-accent border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-primary/10 transition-colors"
            >
              {isDark
                ? <><Moon className="w-4 h-4 shrink-0" />{t('darkTheme')}</>
                : <><Sun className="w-4 h-4 shrink-0" />{t('lightTheme')}</>
              }
            </button>
            {/* Language — desktop: normal select; mobile sidebar: bottom sheet */}
            <div className="hidden lg:block">
              <Select value={lang} onValueChange={changeLang}>
                <SelectTrigger className="w-full h-9 text-xs bg-sidebar-accent border-sidebar-border">
                  <Globe className="w-4 h-4 mr-2 shrink-0" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(langLabels).map(([code, label]) => (
                    <SelectItem key={code} value={code}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <button
              onClick={() => setLangSheetOpen(true)}
              className="lg:hidden w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-sidebar-accent border border-sidebar-border text-sidebar-foreground"
            >
              <Globe className="w-4 h-4 shrink-0" />
              {langLabels[lang]}
            </button>
          </div>
        )}
        {collapsed && (
          <div className="space-y-1">
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center px-3 py-2.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-all w-full"
              title={isDark ? t('darkTheme') : t('lightTheme')}
            >
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button
              onClick={() => {
                const langs = ['qq', 'uz', 'ru', 'en'];
                const idx = langs.indexOf(lang);
                changeLang(langs[(idx + 1) % langs.length]);
              }}
              className="flex items-center justify-center px-3 py-2.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-all w-full"
            >
              <Globe className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
      <LangBottomSheet
        open={langSheetOpen}
        onOpenChange={setLangSheetOpen}
        lang={lang}
        changeLang={changeLang}
      />
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)} 
        />
      )}

      {/* Mobile sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-sidebar z-50 transform transition-transform duration-300 lg:hidden
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="absolute top-4 right-4">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} className="h-8 w-8">
            <X className="w-5 h-5" />
          </Button>
        </div>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col h-screen bg-sidebar border-r border-sidebar-border sticky top-0 transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
      `}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full border border-sidebar-border bg-sidebar shadow-sm hover:bg-sidebar-accent"
        >
          <ChevronLeft className={`w-3 h-3 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </Button>
        {sidebarContent}
      </aside>
    </>
  );
}