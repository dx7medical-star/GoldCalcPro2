import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import { calcSlTpRisk, parseInput, validateInputs } from '@/lib/goldCalc';
import CalcInput from '@/components/calc/CalcInput';
import ResultCard from '@/components/calc/ResultCard';
import SlTpChart from '@/components/calc/SlTpChart';
import OrderTypeToggle from '@/components/calc/OrderTypeToggle';
import LivePriceButton from '@/components/calc/LivePriceButton';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { FileDown } from 'lucide-react';
import jsPDF from 'jspdf';

export default function SlTpRisk() {
  const { t } = useI18n();
  const [direction, setDirection] = useState('buy');
  const [form, setForm] = useState({ entry: '', lot: '', balance: '', riskPercent: '', riskReward: '' });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const handleCalculate = async () => {
    const errs = validateInputs(form, t);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const inputs = {
      entry: parseInput(form.entry),
      lot: parseInput(form.lot),
      balance: parseInput(form.balance),
      riskPercent: parseInput(form.riskPercent),
      riskReward: parseInput(form.riskReward),
      direction,
    };
    const res = calcSlTpRisk(inputs);
    setResult(res);

    await base44.entities.CalculationHistory.create({
      calc_type: 'sl_tp_risk',
      inputs: { ...inputs },
      outputs: { ...res },
    });
  };

  const handleReset = () => {
    setForm({ entry: '', lot: '', balance: '', riskPercent: '', riskReward: '' });
    setErrors({});
    setResult(null);
  };

  const exportPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('XAUUSD - SL/TP Calculator (Risk %)', 14, 20);
    doc.setFontSize(11);
    doc.text(`Direction: ${direction.toUpperCase()}`, 14, 34);
    doc.text(`Entry: ${form.entry}`, 14, 42);
    doc.text(`Lot: ${form.lot}`, 14, 50);
    doc.text(`Balance: $${form.balance}`, 14, 58);
    doc.text(`Risk %: ${form.riskPercent}%`, 14, 66);
    doc.text(`Risk:Reward: ${form.riskReward}`, 14, 74);
    doc.setLineWidth(0.5);
    doc.line(14, 80, 196, 80);
    doc.setFontSize(13);
    doc.text('Results', 14, 90);
    doc.setFontSize(11);
    doc.text(`Stop Loss: ${result.sl}`, 14, 100);
    doc.text(`Take Profit: ${result.tp}`, 14, 108);
    doc.text(`Risk Amount: $${result.riskAmount}`, 14, 116);
    doc.text(`Reward Amount: $${result.rewardAmount}`, 14, 124);
    doc.save('sl-tp-risk.pdf');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('slTpRisk')}</h1>
        <p className="text-sm text-muted-foreground mt-1">XAUUSD · 1 lot = 100 oz</p>
      </div>

      <OrderTypeToggle value={direction} onChange={(d) => { setDirection(d); setResult(null); }} />

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t('entry')}</span>
          <LivePriceButton onPrice={set('entry')} />
        </div>
        <CalcInput label={t('entry')} value={form.entry} onChange={set('entry')} error={errors.entry} />
        <div className="grid grid-cols-2 gap-4">
          <CalcInput label={t('lotSize')} value={form.lot} onChange={set('lot')} error={errors.lot} />
          <CalcInput label={t('balance')} value={form.balance} onChange={set('balance')} error={errors.balance} />
          <CalcInput label={t('riskPercent')} value={form.riskPercent} onChange={set('riskPercent')} error={errors.riskPercent} />
          <CalcInput label={t('riskReward')} value={form.riskReward} onChange={set('riskReward')} error={errors.riskReward} />
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCalculate} className="flex-1">{t('calculate')}</Button>
          <Button onClick={handleReset} variant="outline">{t('reset')}</Button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">{t('results')}</h2>
              <Button variant="outline" size="sm" onClick={exportPdf} className="gap-2">
                <FileDown className="w-4 h-4" />
                {t('exportPdf')}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label={t('sl')} value={result.sl} variant="loss" />
              <ResultCard label={t('tp')} value={result.tp} variant="profit" />
              <ResultCard label={t('loss')} value={`$${result.riskAmount}`} variant="loss" />
              <ResultCard label={t('profit')} value={`$${result.rewardAmount}`} variant="profit" />
              <ResultCard label={t('balanceAfterSl')} value={`$${result.balanceAfterSl}`} variant="loss" />
              <ResultCard label={t('balanceAfterTp')} value={`$${result.balanceAfterTp}`} variant="profit" />
            </div>
            <SlTpChart entry={parseInput(form.entry)} sl={result.sl} tp={result.tp} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}