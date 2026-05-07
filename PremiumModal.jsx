import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

export default function PremiumModal({ open, onClose }) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
            <Lock className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-base font-bold text-foreground">{t('premiumModalTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('upgradeContact')}</p>
        </div>
        <Button className="w-full min-h-[44px]" onClick={onClose}>{t('close')}</Button>
      </div>
    </div>
  );
}