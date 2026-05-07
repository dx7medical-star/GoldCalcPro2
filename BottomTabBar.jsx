import React, { useRef, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UserCircle, Calculator, Clock, AlignJustify, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';

// Pages where the bottom tab bar should be hidden (calculator sub-pages & admin sub-pages)
const HIDDEN_PATHS = ['/sltprisk', '/sl-tp-dollar', '/profit-loss', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc', '/admin', '/admin/users', '/admin/history'];

export default function BottomTabBar() {
  const location = useLocation();
  const { t } = useI18n();
  const scrollPositions = useRef({});
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => { if (u?.role === 'admin') setIsAdmin(true); }).catch(() => {});
  }, []);

  const userTabs = [
    {
      path: '/profile',
      icon: UserCircle,
      label: t('profile'),
      matchPaths: ['/profile'],
    },
    {
      path: '/calculator',
      icon: Calculator,
      label: t('tabCalculator'),
      matchPaths: ['/calculator', '/sltprisk', '/sl-tp-dollar', '/profit-loss', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc'],
    },
    {
      path: '/history',
      icon: Clock,
      label: t('tabHistory'),
      matchPaths: ['/history'],
    },
    {
      path: '/more',
      icon: AlignJustify,
      label: t('tabMore'),
      matchPaths: ['/more'],
    },
  ];

  const adminTabs = [
    {
      path: '/profile',
      icon: UserCircle,
      label: t('profile'),
      matchPaths: ['/profile'],
    },
    {
      path: '/calculator',
      icon: Calculator,
      label: t('tabCalculator'),
      matchPaths: ['/calculator', '/sltprisk', '/sl-tp-dollar', '/profit-loss', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc'],
    },
    {
      path: '/admin-home',
      icon: ShieldCheck,
      label: t('tabAdmin'),
      matchPaths: ['/admin-home', '/admin', '/admin/users', '/admin/history'],
    },
    {
      path: '/history',
      icon: Clock,
      label: t('tabHistory'),
      matchPaths: ['/history'],
    },
    {
      path: '/more',
      icon: AlignJustify,
      label: t('tabMore'),
      matchPaths: ['/more'],
    },
  ];

  const tabs = isAdmin ? adminTabs : userTabs;

  const getActiveTab = () => tabs.find(tab => tab.matchPaths.includes(location.pathname));
  const activeTab = getActiveTab();
  const activeKey = activeTab?.path ?? location.pathname;
  const prevKey = useRef(activeKey);

  useEffect(() => {
    const previous = prevKey.current;
    if (previous !== activeKey) {
      scrollPositions.current[previous] = window.scrollY;
      prevKey.current = activeKey;
    }
    const saved = scrollPositions.current[activeKey] ?? 0;
    requestAnimationFrame(() => {
      window.scrollTo({ top: saved, behavior: 'instant' });
    });
  }, [activeKey]);

  const isActive = (tab) => tab.matchPaths.includes(location.pathname);

  // Hide on calculator inner pages and admin sub-pages
  if (HIDDEN_PATHS.includes(location.pathname)) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
    >
      {/* Floating capsule */}
      <div
        className="pointer-events-auto mx-4 mb-3 bg-card/95 backdrop-blur-xl border border-border rounded-[999px] shadow-[0_4px_24px_rgba(0,0,0,0.15)] flex items-stretch overflow-hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {tabs.map((tab) => {
          const active = isActive(tab);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-3 min-h-[60px] relative select-none active:opacity-70 transition-opacity duration-150"
            >
              {active && (
                <motion.div
                  layoutId="tab-pill"
                  className="absolute inset-x-1 inset-y-1 rounded-[999px] bg-primary/12"
                  transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                />
              )}

              <motion.div
                animate={{ scale: active ? 1.1 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="relative z-10 flex flex-col items-center gap-0.5"
              >
                <Icon
                  className={`w-[22px] h-[22px] transition-colors duration-200 ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                  strokeWidth={active ? 2.3 : 1.8}
                />
                <span
                  className={`text-[10px] font-medium tracking-tight transition-colors duration-200 leading-none ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {tab.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}