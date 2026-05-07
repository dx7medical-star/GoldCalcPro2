import React, { useState, useRef } from 'react';
import { useI18n } from '@/lib/i18n';
import { base44 } from '@/api/base44Client';
import { calcProfitLoss, parseInput, validateInputs, validateSlTpDirection } from '@/lib/goldCalc';
import CalcInput from '@/components/calc/CalcInput';
import ResultCard from '@/components/calc/ResultCard';
import SlTpChart from '@/components/calc/SlTpChart';
import OrderTypeToggle from '@/components/calc/OrderTypeToggle';
import LivePriceButton from '@/components/calc/LivePriceButton';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';

export default function ProfitLoss() {
  const { t } = useI18n();
  const [direction, setDirection] = useState('buy');
  const [form, setForm] = useState({ entry: '', lot: '', sl: '', tp: '', balance: '' });
  const [errors, setErrors] = useState({});
  const [slTpWarning, setSlTpWarning] = useState(null);
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const handleCalculate = async () => {
    const errs = validateInputs(form, t);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const entry = parseInput(form.entry);
    const sl = parseInput(form.sl);
    const tp = parseInput(form.tp);

    const dirErr = validateSlTpDirection({ entry, sl, tp, direction });
    if (dirErr) {
      setSlTpWarning(t(dirErr));
      setResult(null);
      return;
    }
    setSlTpWarning(null);

    const inputs = { entry, lot: parseInput(form.lot), sl, tp, balance: parseInput(form.balance), direction };
    const res = calcProfitLoss(inputs);
    setResult(res);

    await base44.entities.CalculationHistory.create({
      calc_type: 'profit_loss',
      inputs: { ...inputs },
      outputs: { ...res },
    });
  };

  const handleReset = () => {
    setForm({ entry: '', lot: '', sl: '', tp: '', balance: '' });
    setErrors({});
    setSlTpWarning(null);
    setResult(null);
  };

  const exportPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('XAUUSD - Profit/Loss Calculator', 14, 20);
    doc.setFontSize(11);
    doc.text(`Direction: ${direction.toUpperCase()}`, 14, 34);
    doc.text(`Entry: ${form.entry}`, 14, 42);
    doc.text(`Lot: ${form.lot}`, 14, 50);
    doc.text(`Balance: $${form.balance}`, 14, 58);
    doc.text(`SL: ${form.sl}`, 14, 66);
    doc.text(`TP: ${form.tp}`, 14, 74);
    doc.setLineWidth(0.5);
    doc.line(14, 80, 196, 80);
    doc.setFontSize(13);
    doc.text('Results', 14, 90);
    doc.setFontSize(11);
    doc.text(`Loss Amount: $${result.lossAmount}`, 14, 100);
    doc.text(`Profit Amount: $${result.profitAmount}`, 14, 108);
    doc.text(`Balance after SL: $${result.balanceAfterSl}`, 14, 116);
    doc.text(`Balance after TP: $${result.balanceAfterTp}`, 14, 124);
    doc.save('profit-loss.pdf');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('profitLoss')}</h1>
        <p className="text-sm text-muted-foreground mt-1">XAUUSD · 1 lot = 100 oz</p>
      </div>

      <OrderTypeToggle value={direction} onChange={(d) => { setDirection(d); setSlTpWarning(null); setResult(null); }} />

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t('entry')}</span>
          <LivePriceButton onPrice={set('entry')} />
        </div>
        <CalcInput label={t('entry')} value={form.entry} onChange={set('entry')} error={errors.entry} />
        <div className="grid grid-cols-2 gap-4">
          <CalcInput label={t('lotSize')} value={form.lot} onChange={set('lot')} error={errors.lot} />
          <CalcInput label={t('balance')} value={form.balance} onChange={set('balance')} error={errors.balance} />
          <CalcInput label={t('sl')} value={form.sl} onChange={set('sl')} error={errors.sl} />
          <CalcInput label={t('tp')} value={form.tp} onChange={set('tp')} error={errors.tp} />
        </div>

        <AnimatePresence>
          {slTpWarning && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3 text-sm text-destructive font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {slTpWarning}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3">
          <Button onClick={handleCalculate} className="flex-1">{t('calculate')}</Button>
          <Button onClick={handleReset} variant="outline">{t('reset')}</Button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div ref={resultRef} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">{t('results')}</h2>
              <Button variant="outline" size="sm" onClick={exportPdf} className="gap-2">
                <FileDown className="w-4 h-4" />
                {t('exportPdf')}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label={t('lossAmount')} value={`$${result.lossAmount}`} variant="loss" />
              <ResultCard label={t('profitAmount')} value={`$${result.profitAmount}`} variant="profit" />
              <ResultCard label={t('balanceAfterSl')} value={`$${result.balanceAfterSl}`} variant="loss" />
              <ResultCard label={t('balanceAfterTp')} value={`$${result.balanceAfterTp}`} variant="profit" />
            </div>
            <SlTpChart entry={parseInput(form.entry)} sl={parseInput(form.sl)} tp={parseInput(form.tp)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}