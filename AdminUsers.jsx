import React, { useState, useCallback } from 'react';
import { useI18n } from '@/lib/i18n';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/ui/PullToRefreshIndicator';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Monitor, Wifi, Shield, ShieldOff, Trash2, Clock, LogIn, LogOut, UserPlus, X, CreditCard, Star, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

const PAGE_SIZE = 10;

function toTashkent(dateStr) {
  if (!dateStr) return '';
  const tashkent = new Date(new Date(dateStr).getTime() + 5 * 60 * 60 * 1000);
  return format(tashkent, 'dd.MM.yyyy HH:mm');
}

function parseDeviceInfo(userAgent) {
  if (!userAgent) return null;
  const ua = userAgent;
  const iphoneMatch = ua.match(/iPhone\s*OS\s*([\d_]+)/i);
  if (iphoneMatch) return `iOS ${iphoneMatch[1].replace(/_/g, '.')} – iPhone`;
  const ipadMatch = ua.match(/iPad.*OS\s*([\d_]+)/i);
  if (ipadMatch) return `iPadOS ${ipadMatch[1].replace(/_/g, '.')} – iPad`;
  const androidMatch = ua.match(/Android\s*([\d.]+);?\s*([^)]+)\)/i);
  if (androidMatch) return `Android ${androidMatch[1]} – ${androidMatch[2]?.trim() || 'Android device'}`;
  const winMatch = ua.match(/Windows NT ([\d.]+)/i);
  if (winMatch) {
    const v = { '10.0': '10/11', '6.3': '8.1', '6.2': '8', '6.1': '7' };
    return `Windows ${v[winMatch[1]] || winMatch[1]} – PC`;
  }
  const macMatch = ua.match(/Mac OS X ([\d_]+)/i);
  if (macMatch) return `macOS ${macMatch[1].replace(/_/g, '.')} – Mac`;
  if (/Linux/i.test(ua)) return 'Linux – PC';
  return 'Unknown Device';
}

function isOnline(session) {
  if (!session?.last_seen) return false;
  if (session.is_online === false) return false;
  return Date.now() - new Date(session.last_seen).getTime() < 90000;
}

function InviteModal({ onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInvite = async () => {
    setError('');
    if (!email.trim() || !email.includes('@')) { setError("To'g'ri email kiriting"); return; }
    setLoading(true);
    await base44.users.inviteUser(email.trim(), 'user');
    await base44.entities.AdminLog.create({ admin_email: 'admin', action: 'Invite User', target_user: email.trim(), details: 'User invited by admin' });
    setLoading(false);
    onSuccess(email.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Yangi foydalanuvchi qo'shish</h2>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
        <p className="text-xs text-muted-foreground">Foydalanuvchi emailini kiriting. Tizim avtomatik ravishda kirish havolasini yuboradi.</p>
        <div className="space-y-2">
          <Input type="email" placeholder="email@example.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleInvite()} autoFocus />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>Bekor qilish</Button>
          <Button className="flex-1" onClick={handleInvite} disabled={loading}>{loading ? 'Yuborilmoqda...' : 'Taklif yuborish'}</Button>
        </div>
      </div>
    </div>
  );
}

function UserCard({ user, session, sub, isSubLoading, onBlock, onUnblock, onDelete, onSetSubscription, t }) {
  const [expanded, setExpanded] = useState(false);
  const online = isOnline(session);
  const isBlocked = user.role === 'blocked';
  const isAdminUser = user.role === 'admin';
  const isPremium = isAdminUser || (sub?.plan_type === 'premium' && sub?.end_date && new Date(sub.end_date) > new Date());

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Collapsed row */}
      <button
        className="w-full flex items-center gap-3 p-4 text-left active:bg-muted/30 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">{(user.full_name || user.email || '?')[0].toUpperCase()}</span>
          </div>
          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${online ? 'bg-chart-2' : 'bg-muted-foreground/40'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground text-sm truncate">{user.full_name || '—'}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          <div className="flex gap-1 mt-1 flex-wrap">
            <Badge variant={isAdminUser ? 'default' : isBlocked ? 'destructive' : 'secondary'} className="text-xs">
              {isAdminUser ? '🔐 Admin' : isBlocked ? '🚫 Blok' : '👤 User'}
            </Badge>
            <Badge className={`text-xs ${online ? 'bg-chart-2/15 text-chart-2 border border-chart-2/30' : 'bg-muted text-muted-foreground border border-border'}`}>
              {online ? '🟢' : '🔴'} {online ? 'Online' : 'Offline'}
            </Badge>
            <Badge className={`text-xs ${isPremium ? 'bg-accent/20 text-accent border border-accent/40' : 'bg-muted text-muted-foreground border border-border'}`}>
              {isAdminUser ? `♾️ ${t('unlimited')}` : isPremium ? '⭐ Premium' : '🆓 Free'}
            </Badge>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3 space-y-3">
          {/* Actions */}
          {!isAdminUser && (
            <div className="flex flex-wrap gap-2">
              {isBlocked ? (
                <Button variant="outline" size="sm" className="gap-1.5 text-xs text-chart-2 border-chart-2/40 hover:bg-chart-2/10" onClick={onUnblock}>
                  <Shield className="w-3.5 h-3.5" /> Blokni ochish
                </Button>
              ) : (
                <Button variant="outline" size="sm" className="gap-1.5 text-xs text-destructive border-destructive/40 hover:bg-destructive/10" onClick={onBlock}>
                  <ShieldOff className="w-3.5 h-3.5" /> Bloklash
                </Button>
              )}
              <Button variant="outline" size="sm" className="gap-1.5 text-xs text-destructive border-destructive/40 hover:bg-destructive/10" onClick={onDelete}>
                <Trash2 className="w-3.5 h-3.5" /> O'chirish
              </Button>
              {isPremium && !isAdminUser ? (
                <Button variant="outline" size="sm" className="gap-1.5 text-xs text-muted-foreground border-border hover:bg-muted" onClick={() => onSetSubscription('free')} disabled={isSubLoading}>
                  <CreditCard className="w-3.5 h-3.5" /> {isSubLoading ? '...' : 'Free qilish'}
                </Button>
              ) : !isAdminUser ? (
                <Button variant="outline" size="sm" className="gap-1.5 text-xs text-accent border-accent/40 hover:bg-accent/10" onClick={() => onSetSubscription('premium')} disabled={isSubLoading}>
                  <Star className="w-3.5 h-3.5" /> {isSubLoading ? '...' : 'Premium berish'}
                </Button>
              ) : null}
            </div>
          )}

          {/* Session info */}
          <div className="text-xs text-muted-foreground space-y-1.5">
            {session ? (
              <>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1"><Monitor className="w-3 h-3" />{parseDeviceInfo(session.user_agent) || session.device_name || 'Unknown'}</span>
                  <span className="flex items-center gap-1"><Wifi className="w-3 h-3" />IP: {session.ip_address || '—'}</span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {session.first_login && <span className="flex items-center gap-1"><LogIn className="w-3 h-3" />Birinchi: {toTashkent(session.first_login)}</span>}
                  {session.last_seen && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{online ? 'Faol: ' : "So'nggi: "}{toTashkent(session.last_seen)}</span>}
                  {!online && session.last_logout && <span className="flex items-center gap-1"><LogOut className="w-3 h-3" />Chiqish: {toTashkent(session.last_logout)}</span>}
                </div>
              </>
            ) : (
              <p className="italic">Qurilma ma'lumoti yo'q</p>
            )}
            <p className="text-muted-foreground/70">Ro'yxatdan: {user.created_date ? toTashkent(user.created_date) : '—'}</p>
            {isAdminUser ? (
              <div className="flex items-center gap-1 text-primary"><CreditCard className="w-3 h-3" />{t('unlimited')}</div>
            ) : sub?.end_date ? (
              <div className={`flex items-center gap-1 ${isPremium ? 'text-accent' : 'text-muted-foreground/70'}`}>
                <CreditCard className="w-3 h-3" />{isPremium ? '⭐ Premium' : '🆓 Free'} · Muddati: {toTashkent(sub.end_date)}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminUsers() {
  const qc = useQueryClient();
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [subLoadingEmail, setSubLoadingEmail] = useState(null);
  const [page, setPage] = useState(0);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
    refetchInterval: 30000,
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['admin-sessions'],
    queryFn: () => base44.entities.UserSession.list('-last_seen', 500),
    refetchInterval: 30000,
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['admin-all-subs'],
    queryFn: () => base44.entities.Subscription.list('-created_date', 500),
    refetchInterval: 60000,
  });

  const getUserSub = email => subscriptions.find(s => s.user_email === email);
  const getUserSession = email => sessions.find(s => s.user_email === email);

  const setSubscription = async (userEmail, planType) => {
    setSubLoadingEmail(userEmail);
    const existing = getUserSub(userEmail);
    const now = new Date();
    const end = planType === 'premium' ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) : new Date(now.getTime() + 24 * 60 * 60 * 1000);
    if (existing) {
      await base44.entities.Subscription.update(existing.id, { plan_type: planType, status: 'active', start_date: now.toISOString(), end_date: end.toISOString() });
    } else {
      await base44.entities.Subscription.create({ user_email: userEmail, plan_type: planType, status: 'active', start_date: now.toISOString(), end_date: end.toISOString() });
    }
    await base44.entities.AdminLog.create({ admin_email: 'admin', action: `Set Subscription: ${planType}`, target_user: userEmail, details: `Plan set to ${planType} by admin` });
    qc.invalidateQueries({ queryKey: ['admin-all-subs'] });
    qc.invalidateQueries({ queryKey: ['subscription', userEmail] });
    setSubLoadingEmail(null);
  };

  const blockMutation = useMutation({
    mutationFn: async (user) => {
      await base44.entities.User.update(user.id, { role: 'blocked' });
      const userSessions = sessions.filter(s => s.user_email === user.email);
      for (const s of userSessions) await base44.entities.UserSession.update(s.id, { is_online: false });
      await base44.entities.AdminLog.create({ admin_email: 'admin', action: 'Block User', target_user: user.email, details: 'User blocked by admin' });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); qc.invalidateQueries({ queryKey: ['admin-sessions'] }); },
  });

  const unblockMutation = useMutation({
    mutationFn: async (user) => {
      await base44.entities.User.update(user.id, { role: 'user' });
      await base44.entities.AdminLog.create({ admin_email: 'admin', action: 'Unblock User', target_user: user.email, details: 'User unblocked by admin' });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (user) => {
      const userSessions = sessions.filter(s => s.user_email === user.email);
      for (const s of userSessions) await base44.entities.UserSession.delete(s.id);
      await base44.entities.AdminLog.create({ admin_email: 'admin', action: 'Delete User', target_user: user.email, details: 'User deleted by admin' });
      await base44.entities.User.delete(user.id);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); qc.invalidateQueries({ queryKey: ['admin-sessions'] }); },
  });

  const handleRefresh = useCallback(async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: ['admin-users'] }), qc.invalidateQueries({ queryKey: ['admin-sessions'] })]);
  }, [qc]);

  const { pullY, refreshing } = usePullToRefresh(handleRefresh);

  // Sort: admins first, then by created_date ascending
  const filtered = users
    .filter(u => u.email?.toLowerCase().includes(search.toLowerCase()) || u.full_name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.role === 'admin' && b.role !== 'admin') return -1;
      if (b.role === 'admin' && a.role !== 'admin') return 1;
      return new Date(a.created_date) - new Date(b.created_date);
    });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const onlineCount = users.filter(u => isOnline(getUserSession(u.email))).length;

  return (
    <div className="space-y-6">
      <PullToRefreshIndicator pullY={pullY} refreshing={refreshing} />
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onSuccess={email => { setInviteSuccess(email); qc.invalidateQueries({ queryKey: ['admin-users'] }); setTimeout(() => setInviteSuccess(''), 4000); }}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Foydalanuvchilar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {users.length} ta · <span className="text-chart-2 font-semibold">{onlineCount} online</span>
          </p>
        </div>
        <Button onClick={() => setShowInvite(true)} className="gap-2 self-start sm:self-auto">
          <UserPlus className="w-4 h-4" /> Foydalanuvchi qo'shish
        </Button>
      </div>

      {inviteSuccess && (
        <div className="bg-chart-2/10 border border-chart-2/30 text-chart-2 text-sm px-4 py-2.5 rounded-lg">
          ✅ <strong>{inviteSuccess}</strong> ga taklif muvaffaqiyatli yuborildi.
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Ism yoki email bo'yicha qidirish..." className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {paginated.map(user => (
              <UserCard
                key={user.id}
                user={user}
                session={getUserSession(user.email)}
                sub={getUserSub(user.email)}
                isSubLoading={subLoadingEmail === user.email}
                onBlock={() => blockMutation.mutate(user)}
                onUnblock={() => unblockMutation.mutate(user)}
                onDelete={() => { if (confirm(`"${user.email}" foydalanuvchisini o'chirishni tasdiqlaysizmi?`)) deleteMutation.mutate(user); }}
                onSetSubscription={planType => setSubscription(user.email, planType)}
                t={t}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground">{page + 1} / {totalPages}</span>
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