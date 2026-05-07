import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, RefreshCw } from 'lucide-react';
import { format, isAfter, parseISO } from 'date-fns';

export default function AdminSubscriptions() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: subs = [], isLoading } = useQuery({
    queryKey: ['admin-subs'],
    queryFn: () => base44.entities.Subscription.list('-created_date', 500),
  });

  const renewMutation = useMutation({
    mutationFn: async (sub) => {
      const now = new Date();
      const months = sub.plan === 'annual' ? 12 : sub.plan === 'quarterly' ? 3 : 1;
      const newExpiry = new Date(now);
      newExpiry.setMonth(newExpiry.getMonth() + months);
      await base44.entities.Subscription.update(sub.id, {
        status: 'active',
        start_date: format(now, 'yyyy-MM-dd'),
        expiry_date: format(newExpiry, 'yyyy-MM-dd'),
      });
      await base44.entities.AdminLog.create({
        admin_email: 'admin',
        action: 'Renew Subscription',
        target_user: sub.user_email,
        details: `Renewed to ${format(newExpiry, 'yyyy-MM-dd')}`,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-subs'] }),
  });

  const today = new Date();

  const getActualStatus = (sub) => {
    if (sub.status === 'cancelled') return 'cancelled';
    if (sub.status === 'trial') return 'trial';
    if (sub.expiry_date && !isAfter(parseISO(sub.expiry_date), today)) return 'expired';
    return sub.status;
  };

  const statusBadge = {
    active: <Badge className="bg-chart-2/15 text-chart-2 border-chart-2/30 text-xs">Faol</Badge>,
    expired: <Badge variant="destructive" className="text-xs">Muddati o'tgan</Badge>,
    cancelled: <Badge variant="outline" className="text-xs">Bekor qilingan</Badge>,
    trial: <Badge variant="secondary" className="text-xs">Sinov</Badge>,
  };

  const filtered = subs.filter(s => {
    const matchSearch = s.user_email?.toLowerCase().includes(search.toLowerCase());
    const status = getActualStatus(s);
    const matchFilter = filterStatus === 'all' || status === filterStatus;
    return matchSearch && matchFilter;
  });

  const exportCsv = () => {
    const rows = [
      ['Email', 'Plan', 'Status', 'Start', 'Expiry', 'Amount'],
      ...filtered.map(s => [s.user_email, s.plan, getActualStatus(s), s.start_date, s.expiry_date, s.amount_paid || 0]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'subscriptions.csv';
    a.click();
  };

  const totalRevenue = subs.reduce((a, s) => a + (s.amount_paid || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Obunalar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {subs.length} records · <span className="text-chart-2 font-semibold">${totalRevenue.toFixed(0)} total revenue</span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} className="gap-2">
          <Download className="w-4 h-4" />
          CSV Eksport
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Email bo'yicha qidirish..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barchasi</SelectItem>
            <SelectItem value="active">Faol</SelectItem>
            <SelectItem value="expired">Muddati o'tgan</SelectItem>
            <SelectItem value="trial">Sinov</SelectItem>
            <SelectItem value="cancelled">Bekor qilingan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center py-16 text-muted-foreground">Obunalar topilmadi.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => {
            const status = getActualStatus(sub);
            return (
              <div key={sub.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {statusBadge[status]}
                      <Badge variant="outline" className="text-xs capitalize">{sub.plan}</Badge>
                    </div>
                    <p className="font-semibold text-foreground text-sm">{sub.user_email}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {sub.start_date} → {sub.expiry_date}
                      {sub.amount_paid ? <span className="ml-2 text-chart-2 font-medium">${sub.amount_paid}</span> : null}
                    </p>
                  </div>
                  {status !== 'active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs"
                      onClick={() => renewMutation.mutate(sub)}
                      disabled={renewMutation.isPending}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Yangilash
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}