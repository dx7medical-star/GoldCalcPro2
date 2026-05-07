import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, UserCheck, CreditCard, AlertCircle, TrendingUp, Activity } from 'lucide-react';
import { format, isAfter, parseISO } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import AdminStatCard from '@/components/admin/AdminStatCard';

export default function AdminDashboard() {
  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: subs = [] } = useQuery({
    queryKey: ['admin-subs'],
    queryFn: () => base44.entities.Subscription.filter({}, '-created_date', 500).catch(() => []),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['admin-logs'],
    queryFn: () => base44.entities.AdminLog.list('-created_date', 200),
  });

  const { data: history = [] } = useQuery({
    queryKey: ['admin-history'],
    queryFn: () => base44.entities.CalculationHistory.list('-created_date', 500),
  });

  const today = new Date();
  const activeSubs = subs.filter(s => s.plan_type === 'premium' && s.end_date && isAfter(parseISO(s.end_date), today));
  const expiredSubs = subs.filter(s => s.end_date && !isAfter(parseISO(s.end_date), today));
  const revenue = subs.filter(s => s.amount_paid).reduce((acc, s) => acc + (s.amount_paid || 0), 0);

  // Daily calcs for last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = format(d, 'MMM d');
    const dateStr = format(d, 'yyyy-MM-dd');
    const count = history.filter(h => h.created_date && h.created_date.startsWith(dateStr)).length;
    return { label, count };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
        <p className="text-sm text-muted-foreground mt-1">XAUUSD Gold Calculator — Umumiy ko'rinish</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <AdminStatCard icon={Users} label="Jami foydalanuvchilar" value={users.length} color="primary" />
        <AdminStatCard icon={UserCheck} label="Faol obunalar" value={activeSubs.length} color="profit" />
        <AdminStatCard icon={AlertCircle} label="Muddati o'tgan" value={expiredSubs.length} color="loss" />
        <AdminStatCard icon={CreditCard} label="Jami daromad" value={`$${revenue.toFixed(0)}`} color="accent" />
        <AdminStatCard icon={Activity} label="Jami hisob-kitoblar" value={history.length} color="primary" />
        <AdminStatCard icon={TrendingUp} label="Admin harakatlari" value={logs.length} color="muted" />
      </div>

      <div className="bg-card rounded-xl border border-border p-5">
        <h2 className="text-sm font-semibold text-foreground mb-4">Hisob-kitoblar – So'nggi 7 kun</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last7}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <Tooltip
              contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Hisob-kitoblar" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-card rounded-xl border border-border p-5">
        <h2 className="text-sm font-semibold text-foreground mb-3">So'nggi admin harakatlari</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">Hali harakatlar yo'q.</p>
        ) : (
          <div className="space-y-2">
            {logs.slice(0, 8).map((log) => (
              <div key={log.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                <div>
                  <span className="font-medium text-foreground">{log.action}</span>
                  {log.target_user && <span className="text-muted-foreground ml-2">→ {log.target_user}</span>}
                </div>
                <span className="text-xs text-muted-foreground">
                  {log.created_date ? format(new Date(log.created_date), 'MMM d, HH:mm') : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}