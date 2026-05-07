import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, FileDown } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';

const typeVariant = {
  sl_tp_risk: 'default',
  sl_tp_dollar: 'secondary',
  profit_loss: 'outline',
  lot_calc: 'destructive',
};

const typeLabel = {
  sl_tp_risk: 'SL/TP Risk%',
  sl_tp_dollar: 'SL/TP $',
  profit_loss: 'P&L',
  lot_calc: 'Lot',
};

export default function AdminHistory() {
  const [search, setSearch] = useState('');

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['admin-history-all'],
    queryFn: () => base44.entities.CalculationHistory.list('-created_date', 1000),
  });

  const filtered = history.filter(h =>
    !search || h.created_by?.toLowerCase().includes(search.toLowerCase())
  );

  const exportPdf = () => {
    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageW, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('XAUUSD Gold Calculator', 14, 12);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Hisob-kitob tarixi', 14, 21);
    doc.text(`Sana: ${format(new Date(), 'yyyy-MM-dd HH:mm')}`, pageW - 14, 21, { align: 'right' });
    doc.text(`Jami yozuvlar: ${filtered.length}`, pageW - 14, 15, { align: 'right' });

    doc.setTextColor(0, 0, 0);
    let y = 38;

    filtered.forEach((record, idx) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      // Card background
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(10, y - 4, pageW - 20, 34, 2, 2, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(10, y - 4, pageW - 20, 34, 2, 2, 'S');

      // Type badge
      doc.setFillColor(37, 99, 235);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      const typeText = typeLabel[record.calc_type] || record.calc_type;
      doc.roundedRect(14, y - 1, 28, 7, 1, 1, 'F');
      doc.text(typeText, 28, y + 4, { align: 'center' });

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const tashkentDate = record.created_date ? new Date(new Date(record.created_date).getTime() + 5 * 60 * 60 * 1000) : null;
      const dateStr = tashkentDate ? format(tashkentDate, 'dd.MM.yyyy HH:mm') : '—';
      doc.text(dateStr, pageW - 14, y + 4, { align: 'right' });

      if (record.created_by) {
        doc.text(record.created_by, 46, y + 4);
      }

      // Inputs & Outputs
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('Inputs:', 14, y + 13);
      doc.text('Results:', pageW / 2, y + 13);

      doc.setFont('helvetica', 'normal');
      const inputStr = record.inputs
        ? Object.entries(record.inputs).map(([k, v]) => `${k}: ${typeof v === 'number' ? v.toFixed(3) : v}`).join('  |  ')
        : '—';
      const outputStr = record.outputs
        ? Object.entries(record.outputs).map(([k, v]) => `${k}: ${typeof v === 'number' ? v.toFixed(3) : v}`).join('  |  ')
        : '—';

      doc.text(doc.splitTextToSize(inputStr, pageW / 2 - 20), 14, y + 19);
      doc.text(doc.splitTextToSize(outputStr, pageW / 2 - 20), pageW / 2, y + 19);

      y += 42;
    });

    doc.save('hisob-kitob-tarixi.pdf');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hisob-kitob tarixi</h1>
          <p className="text-sm text-muted-foreground mt-1">{history.length} ta yozuv</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportPdf} disabled={!filtered.length} className="gap-2">
          <FileDown className="w-4 h-4" />
          PDF Eksport
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Email bo'yicha filtrlash..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center py-16 text-muted-foreground">Yozuvlar topilmadi.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((record) => (
            <div key={record.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={typeVariant[record.calc_type]}>{typeLabel[record.calc_type]}</Badge>
                  {record.created_by && (
                    <span className="text-xs text-muted-foreground">{record.created_by}</span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {record.created_date ? format(new Date(new Date(record.created_date).getTime() + 5 * 60 * 60 * 1000), 'dd.MM.yyyy HH:mm') : ''}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Kiritilgan</p>
                  {record.inputs && Object.entries(record.inputs).map(([k, v]) => (
                    <p key={k} className="text-foreground text-xs">
                      <span className="text-muted-foreground">{k}:</span> {typeof v === 'number' ? v.toFixed(3) : String(v)}
                    </p>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Natija</p>
                  {record.outputs && Object.entries(record.outputs).map(([k, v]) => (
                    <p key={k} className="text-foreground text-xs">
                      <span className="text-muted-foreground">{k}:</span> {typeof v === 'number' ? v.toFixed(3) : String(v)}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}