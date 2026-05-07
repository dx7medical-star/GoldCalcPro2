import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { Calculator, DollarSign, TrendingUp, Layers, PieChart, BarChart2, Gauge, ChevronRight, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSubscription, isCalcLocked } from '@/lib/useSubscription';
import PremiumModal from '@/components/subscription/PremiumModal';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function CalculatorHome() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { isPremium } = useSubscription(user?.email, user?.role);

  const calculators = [
    { path: '/sltprisk',        icon: Calculator, label: t('slTpRisk'),      color: 'text-primary',     bg: 'bg-primary/10' },
    { path: '/sl-tp-dollar',    icon: DollarSign, label: t('slTpDollar'),    color: 'text-chart-2',     bg: 'bg-chart-2/10' },
    { path: '/profit-loss',     icon: TrendingUp, label: t('profitLoss'),    color: 'text-accent',      bg: 'bg-accent/10' },
    { path: '/lot-calc',        icon: Layers,     label: t('lotCalc'),       color: 'text-primary',     bg: 'bg-primary/10' },
    { path: '/margin-calc',     icon: PieChart,   label: t('marginCalc'),    color: 'text-chart-2',     bg: 'bg-chart-2/10' },
    { path: '/lot-margin-calc', icon: BarChart2,  label: t('lotMarginCalc'), color: 'text-accent',      bg: 'bg-accent/10' },
    { path: '/leverage-calc',   icon: Gauge,      label: t('leverageCalc'),  color: 'text-destructive', bg: 'bg-destructive/10' },
  ];

  const handleCalcPress = (calc) => {
    if (isCalcLocked(calc.path, isPremium)) {
      setModalOpen(true);
    } else {
      navigate(calc.path);
    }
  };

  return (
    <div className="space-y-2">
      <PremiumModal open={modalOpen} onClose={() => setModalOpen(false)} />
      {calculators.map((calc, i) => {
        const Icon = calc.icon;
        const locked = isCalcLocked(calc.path, isPremium);
        return (
          <motion.button
            key={calc.path}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => handleCalcPress(calc)}
            className={`w-full flex items-center gap-4 bg-card rounded-2xl border border-border px-4 py-3.5 text-left active:scale-[0.98] transition-transform duration-100 hover:bg-muted/30 ${locked ? 'opacity-60' : ''}`}
          >
            <div className={`w-10 h-10 rounded-xl ${locked ? 'bg-muted' : calc.bg} flex items-center justify-center shrink-0`}>
              {locked
                ? <Lock className="w-4 h-4 text-muted-foreground" />
                : <Icon className={`w-5 h-5 ${calc.color}`} />
              }
            </div>
            <span className="flex-1 text-sm font-medium text-foreground">{calc.label}</span>
            {locked ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/20 text-accent">Premium</span>
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}