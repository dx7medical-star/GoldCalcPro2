import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import { calcLotFromMargin, parseInput, validateInputs } from '@/lib/goldCalc';
import CalcInput from '@/components/calc/CalcInput';
import ResultCard from '@/components/calc/ResultCard';
import LivePriceButton from '@/components/calc/LivePriceButton';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function LotMarginCalc() {
  const { t } = useI18n();
  const [form, setForm] = useState({ balance: '', entry: '', marginPct: '', leverage: '' });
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
      marginPct: parseInput(form.marginPct),
      leverage: parseInput(form.leverage),
    };
    const res = calcLotFromMargin(inputs);
    if (!res) return;
    setResult(res);

    await base44.entities.CalculationHistory.create({
      calc_type: 'lot_margin_calc',
      inputs: { ...inputs },
      outputs: { ...res },
    });
  };

  const handleReset = () => {
    setForm({ balance: '', entry: '', marginPct: '', leverage: '' });
    setErrors({});
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('lotMarginCalc')}</h1>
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
          <CalcInput label={t('marginPercent')} value={form.marginPct} onChange={set('marginPct')} error={errors.marginPct} placeholder="0" />
          <CalcInput label={t('leverage')} value={form.leverage} onChange={set('leverage')} error={errors.leverage} placeholder="0" />
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCalculate} className="flex-1">{t('calculate')}</Button>
          <Button onClick={handleReset} variant="outline">{t('reset')}</Button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <h2 className="text-base font-semibold text-foreground">{t('results')}</h2>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label={t('marginDollar')} value={`$${result.marginUsd}`} variant="primary" />
              <ResultCard label={t('allowedLot')} value={result.lot} variant="profit" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}