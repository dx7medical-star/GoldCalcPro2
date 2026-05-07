import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut, User, Calendar, Shield, Globe, Trash2, AlertTriangle, Sun, Moon, Monitor, CreditCard, Eye, EyeOff } from 'lucide-react';
import { useSubscription } from '@/lib/useSubscription';
import SubscriptionCountdown from '@/components/subscription/SubscriptionCountdown';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import LangBottomSheet from '@/components/ui/LangBottomSheet';
import { useTheme } from '@/lib/ThemeContext';

const langLabels = { qq: 'Qaraqalpaq', uz: "O'zbek", ru: 'Русский', en: 'English' };

function DeleteAccountDialog({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">Delete Account</h2>
            <p className="text-xs text-muted-foreground mt-0.5">This action cannot be undone</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          All your data including calculation history and session info will be permanently deleted.
        </p>
        <div className="flex gap-2 pt-1">
          <Button variant="outline" className="flex-1 min-h-[44px]" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" className="flex-1 min-h-[44px]" onClick={onConfirm}>
            Delete My Account
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { t, lang, changeLang } = useI18n();
  const { isDark, theme, setTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => { setUser(u); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const [privacyOn, setPrivacyOn] = useState(false);
  const { subscription, isPremium, isAdmin: isAdminUser, endDate } = useSubscription(user?.email, user?.role);
  const mask = (val) => privacyOn ? '•••••' : (val || '—');

  const handleLogout = () => {
    base44.auth.logout('/');
  };

  const handleDeleteAccount = async () => {
    // Delete all calculation history for this user
    const history = await base44.entities.CalculationHistory.filter({ created_by: user.email });
    for (const r of history) {
      await base44.entities.CalculationHistory.delete(r.id);
    }
    // Delete user sessions
    const sessions = await base44.entities.UserSession.filter({ user_email: user.email });
    for (const s of sessions) {
      await base44.entities.UserSession.delete(s.id);
    }
    // Log the deletion
    await base44.entities.AdminLog.create({
      admin_email: user.email,
      action: 'Delete Account',
      target_user: user.email,
      details: 'User self-deleted their account',
    });
    await base44.entities.User.delete(user.id);
    base44.auth.logout('/');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-lg">
      {showDeleteDialog && (
        <DeleteAccountDialog
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteDialog(false)}
        />
      )}

      {/* Avatar & Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border p-6"
      >
        <div className="flex items-start gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0">
            <span className="text-2xl font-bold text-primary">
              {privacyOn ? '?' : (user?.full_name || user?.email || 'U')[0].toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-foreground">{mask(user?.full_name)}</h2>
                <p className="text-sm text-muted-foreground">{mask(user?.email)}</p>
                <Badge variant={user?.role === 'admin' ? 'default' : 'secondary'} className="mt-1 text-xs">
                  {user?.role === 'admin' ? `🔐 ${t('roleAdmin')}` : `👤 ${t('roleUser')}`}
                </Badge>
              </div>
              <button
                onClick={() => setPrivacyOn(p => !p)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 active:opacity-60 transition-opacity mt-1"
              >
                {privacyOn ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center gap-3 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t('fullName')}:</span>
            <span className="font-medium text-foreground">{mask(user?.full_name)}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t('joined')}:</span>
            <span className="font-medium text-foreground">
              {user?.created_date ? format(new Date(new Date(user.created_date).getTime() + 5 * 60 * 60 * 1000), 'dd.MM.yyyy HH:mm') : '—'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Subscription */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
        className="bg-card rounded-2xl border border-border p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">{t('subscription')}</span>
          </div>
          <Badge
            className={isPremium
              ? 'bg-accent/20 text-accent border border-accent/40 text-xs font-bold'
              : 'bg-muted text-muted-foreground border border-border text-xs'
            }
          >
            {isPremium ? t('subscriptionPremium') : t('subscriptionFree')}
          </Badge>
        </div>
        <SubscriptionCountdown endDate={endDate} isPremium={isPremium} isAdmin={isAdminUser} />
      </motion.div>

      {/* Language Preference */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-card rounded-2xl border border-border p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-foreground">{t('preferences')}</h3>
        {/* Theme Toggle — Select dropdown */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="w-4 h-4 text-muted-foreground" /> : theme === 'system' ? <Monitor className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
            <span className="text-sm text-foreground">{t('theme')}</span>
          </div>
          <Select value={theme} onValueChange={setTheme}>
            <SelectTrigger className="w-40 min-h-[44px] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">
                <span className="flex items-center gap-2"><Sun className="w-3.5 h-3.5" />{t('lightTheme')}</span>
              </SelectItem>
              <SelectItem value="dark">
                <span className="flex items-center gap-2"><Moon className="w-3.5 h-3.5" />{t('darkTheme')}</span>
              </SelectItem>
              <SelectItem value="system">
                <span className="flex items-center gap-2"><Monitor className="w-3.5 h-3.5" />{t('systemTheme')}</span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{t('language')}</span>
          </div>
          {/* Desktop: normal select */}
          <div className="hidden lg:block">
            <Select value={lang} onValueChange={changeLang}>
              <SelectTrigger className="w-36 min-h-[44px] text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(langLabels).map(([code, label]) => (
                  <SelectItem key={code} value={code}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Mobile: bottom sheet trigger */}
          <button
            onClick={() => setLangSheetOpen(true)}
            className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-lg border border-input text-sm font-medium min-h-[44px] bg-background"
          >
            {langLabels[lang]}
          </button>
        </div>
        <LangBottomSheet
          open={langSheetOpen}
          onOpenChange={setLangSheetOpen}
          lang={lang}
          changeLang={changeLang}
        />
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-3"
      >
        <Button
          variant="destructive"
          className="w-full gap-2 min-h-[44px]"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          {t('logout')}
        </Button>

        <Button
          variant="outline"
          className="w-full gap-2 min-h-[44px] text-destructive border-destructive/40 hover:bg-destructive/10"
          onClick={() => setShowDeleteDialog(true)}
        >
          <Trash2 className="w-4 h-4" />
          {t('deleteAccount')}
        </Button>
      </motion.div>
    </div>
  );
}