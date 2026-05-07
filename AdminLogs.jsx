import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Trash2, ShieldCheck, AlertTriangle, Info } from 'lucide-react';
import { format } from 'date-fns';

const actionIcon = (action) => {
  if (action?.toLowerCase().includes('delete') || action?.toLowerCase().includes('deactivate')) {
    return <AlertTriangle className="w-4 h-4 text-destructive" />;
  }
  if (action?.toLowerCase().includes('create') || action?.toLowerCase().includes('renew')) {
    return <ShieldCheck className="w-4 h-4 text-chart-2" />;
  }
  return <Info className="w-4 h-4 text-primary" />;
};

export default function AdminLogs() {
  const qc = useQueryClient();

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['admin-logs'],
    queryFn: () => base44.entities.AdminLog.list('-created_date', 500),
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      for (const log of logs) {
        await base44.entities.AdminLog.delete(log.id);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-logs'] }),
  });

  const exportCsv = () => {
    const rows = [
      ['Date', 'Admin', 'Action', 'Target User', 'Details'],
      ...logs.map(l => [
        l.created_date ? format(new Date(l.created_date), 'yyyy-MM-dd HH:mm') : '',
        l.admin_email || '',
        l.action,
        l.target_user || '',
        l.details || '',
      ]),
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'admin-logs.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Jurnali</h1>
          <p className="text-sm text-muted-foreground mt-1">{logs.length} ta yozuv</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={!logs.length} className="gap-2">
            <Download className="w-4 h-4" />
            Eksport
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => clearMutation.mutate()}
            disabled={!logs.length || clearMutation.isPending}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Tozalash
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <p className="text-center py-16 text-muted-foreground">Hali jurnal yo'q.</p>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div key={log.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{actionIcon(log.action)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground text-sm">{log.action}</span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {log.created_date ? format(new Date(log.created_date), 'MMM d, HH:mm') : ''}
                    </span>
                  </div>
                  {log.target_user && (
                    <p className="text-xs text-muted-foreground mt-0.5">Foydalanuvchi: {log.target_user}</p>
                  )}
                  {log.details && (
                    <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}