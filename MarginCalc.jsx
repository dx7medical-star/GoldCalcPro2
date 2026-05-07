import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import { calcMargin, parseInput, validateInputs } from '@/lib/goldCalc';
import CalcInput from '@/components/calc/CalcInput';
import ResultCard from '@/components/calc/ResultCard';
import LivePriceButton from '@/components/calc/LivePriceButton';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function MarginCalc() {
  const { t } = useI18n();
  const [form, setForm] = useState({ balance: '', entry: '', lot: '', leverage: '' });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const handleCalculate = async () => {
    const errs = validateInputs(form, t);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const inputs = {
      balance: parseInput(form.balance),
      entry: parseInput(form.entry),
      lot: parseInput(form.lot),
      leverage: parseInput(form.leverage),
    };
    const res = calcMargin(inputs);
    if (!res) return;
    setResult(res);

    await base44.entities.CalculationHistory.create({
      calc_type: 'margin_calc',
      inputs: { ...inputs },
      outputs: { ...res },
    });
  };

  const handleReset = () => {
    setForm({ balance: '', entry: '', lot: '', leverage: '' });
    setErrors({});
    setResult(null);
  };

  const getMarginStatus = (pct) => {
    if (pct > 100) return {
      variant: 'loss',
      icon: AlertTriangle,
      message: t('marginStatus.cannotOpen'),
    };
    if (pct >= 70) return {
      variant: 'loss',
      icon: AlertTriangle,
      message: t('marginStatus.high'),
    };
    return {
      variant: 'profit',
      icon: CheckCircle2,
      message: t('marginStatus.low'),
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('marginCalc')}</h1>
        <p className="text-sm text-muted-foreground mt-1">XAUUSD · 1 lot = 100 oz</p>
      </div>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t('entry')}</span>
          <LivePriceButton onPrice={set('entry')} />
        </div>
        <CalcInput label={t('entry')} value={form.entry} onChange={set('entry')} error={errors.entry} />
        <div className="grid grid-cols-2 gap-4">
          <CalcInput label={t('balance')} value={form.balance} onChange={set('balance')} error={errors.balance} />
          <CalcInput label={t('lotSize')} value={form.lot} onChange={set('lot')} error={errors.lot} />
          <CalcInput label={t('leverage')} value={form.leverage} onChange={set('leverage')} error={errors.leverage} placeholder="0" />
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCalculate} className="flex-1">{t('calculate')}</Button>
          <Button onClick={handleReset} variant="outline">{t('reset')}</Button>
        </div>
      </div>

      <AnimatePresence>
        {result && (() => {
          const status = getMarginStatus(result.marginPct);
          const Icon = status.icon;
          return (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <h2 className="text-base font-semibold text-foreground">{t('results')}</h2>
              <div className="grid grid-cols-2 gap-3">
                <ResultCard label={t('marginDollar')} value={`$${result.marginUsd}`} variant="primary" />
                <ResultCard label={t('marginPercent')} value={`${result.marginPct}%`} variant={status.variant} />
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center gap-3 p-4 rounded-xl border ${
                  status.variant === 'profit'
                    ? 'bg-chart-2/10 border-chart-2/30 text-chart-2'
                    : 'bg-destructive/10 border-destructive/30 text-destructive'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-sm font-semibold">{status.message}</span>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}