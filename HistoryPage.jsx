import React, { useState, useCallback, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';

function recordsLabel(count, lang) {
  if (lang === 'uz') return `${count} yozuv`;
  if (lang === 'qq') return `${count} jazıw`;
  if (lang === 'ru') {
    const m10 = count % 10, m100 = count % 100;
    if (m10 === 1 && m100 !== 11) return `${count} запись`;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${count} записи`;
    return `${count} записей`;
  }
  return `${count} records`;
}
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, ChevronLeft, ChevronRight, FileDown, Lock } from 'lucide-react';
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/ui/PullToRefreshIndicator';
import { motion, AnimatePresence } from 'framer-motion';
import { useSubscription } from '@/lib/useSubscription';

function toTashkent(dateStr) {
  if (!dateStr) return '';
  const tashkent = new Date(new Date(dateStr).getTime() + 5 * 60 * 60 * 1000);
  return format(tashkent, 'dd.MM.yyyy HH:mm');
}

const PAGE_SIZE = 10;

const typeVariant = {
  sl_tp_risk: 'default',
  sl_tp_dollar: 'secondary',
  profit_loss: 'outline',
  lot_calc: 'destructive',
};

function HistoryLockedView() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
      <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
        <Lock className="w-8 h-8 text-accent" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-bold text-foreground">{t('premiumModalTitle')}</h2>
        <p className="text-sm text-muted-foreground max-w-xs">{t('historyLocked')}</p>
      </div>
      <div className="px-4 py-2.5 rounded-xl bg-accent/10 border border-accent/30 text-sm font-semibold text-accent">
        {t('upgradeContact')}
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { t, lang } = useI18n();
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const [currentUser, setCurrentUser] = React.useState(null);
  React.useEffect(() => { base44.auth.me().then(setCurrentUser).catch(() => {}); }, []);

  const { isPremium, isAdmin, isLoading: subLoading } = useSubscription(currentUser?.email, currentUser?.role);
  const canAccess = isPremium || isAdmin;

  const { data: allRecords = [], isLoading } = useQuery({
    queryKey: ['calc-history', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      return base44.entities.CalculationHistory.filter({ created_by: currentUser.email }, '-created_date', 500);
    },
    enabled: !!currentUser && canAccess,
  });

  const handleRefresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['calc-history'] });
  }, [queryClient]);

  const { pullY, refreshing } = usePullToRefresh(handleRefresh);

  const totalPages = Math.ceil(allRecords.length / PAGE_SIZE);
  const records = allRecords.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const clearMutation = useMutation({
    mutationFn: async () => {
      for (const r of allRecords) {
        await base44.entities.CalculationHistory.delete(r.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calc-history'] });
      setPage(0);
    },
  });

  const exportPdf = () => {
    if (!allRecords.length) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('XAUUSD Gold — Calculation History', 14, 18);
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    const nowTashkent = new Date(new Date().getTime() + 5 * 60 * 60 * 1000);
    doc.text(`Exported: ${format(nowTashkent, 'yyyy-MM-dd HH:mm')} (UTC+5) · ${allRecords.length} records`, 14, 26);
    doc.setTextColor(0, 0, 0);

    let y = 36;
    allRecords.forEach((r, idx) => {
      if (y > 265) { doc.addPage(); y = 18; }
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      const typeLabels = { sl_tp_risk: 'SL/TP Risk%', sl_tp_dollar: 'SL/TP $', profit_loss: 'P&L', lot_calc: 'Lot Calc', margin_calc: 'Margin', lot_margin_calc: 'Lot (Margin)', leverage_calc: 'Leverage' };
      doc.text(`${idx + 1}. ${typeLabels[r.calc_type] || r.calc_type}`, 14, y);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(toTashkent(r.created_date), 160, y);
      doc.setTextColor(0, 0, 0);
      y += 5;
      if (r.inputs) {
        const inputStr = Object.entries(r.inputs).map(([k, v]) => `${k}: ${typeof v === 'number' ? v.toFixed(3) : v}`).join('  |  ');
        doc.text(`In: ${inputStr}`, 18, y); y += 5;
      }
      if (r.outputs) {
        const outStr = Object.entries(r.outputs).map(([k, v]) => `${k}: ${typeof v === 'number' ? v.toFixed(3) : v}`).join('  |  ');
        doc.text(`Out: ${outStr}`, 18, y); y += 5;
      }
      doc.setDrawColor(220, 220, 220);
      doc.line(14, y, 196, y);
      y += 4;
    });
    doc.save('xauusd-history.pdf');
  };

  // Show locked view for free users (after we know subscription status)
  if (!subLoading && !canAccess) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-foreground">{t('history')}</h1>
        <HistoryLockedView />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PullToRefreshIndicator pullY={pullY} refreshing={refreshing} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('history')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{recordsLabel(allRecords.length, lang)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportPdf} disabled={!allRecords.length}>
            <FileDown className="w-4 h-4 mr-2" />
            {t('exportPdf')}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => clearMutation.mutate()}
            disabled={!allRecords.length || clearMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {t('clearHistory')}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : allRecords.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">{t('noHistory')}</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <AnimatePresence mode="wait">
              {records.map((record, idx) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-card rounded-xl border border-border p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <Badge variant={typeVariant[record.calc_type]}>
                      {t(`calcType.${record.calc_type}`)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {toTashkent(record.created_date)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-1">{t('inputs')}</p>
                      <div className="space-y-0.5">
                        {record.inputs && Object.entries(record.inputs).map(([k, v]) => (
                          <p key={k} className="text-foreground">
                            <span className="text-muted-foreground">{k}:</span> {typeof v === 'number' ? v.toFixed(3) : v}
                          </p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-1">{t('outputs')}</p>
                      <div className="space-y-0.5">
                        {record.outputs && Object.entries(record.outputs).map(([k, v]) => (
                          <p key={k} className="text-foreground">
                            <span className="text-muted-foreground">{k}:</span> {typeof v === 'number' ? v.toFixed(3) : v}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground">{t('page')} {page + 1} / {totalPages}</span>
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}