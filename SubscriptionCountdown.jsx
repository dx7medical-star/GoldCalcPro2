import React, { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { Clock, Infinity } from 'lucide-react';

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export default function SubscriptionCountdown({ endDate, isPremium, isAdmin }) {
  const { t, lang } = useI18n();
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!endDate || isAdmin) return;

    const calc = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining(null);
        return;
      }
      const totalSecs = Math.floor(diff / 1000);
      const secs    = totalSecs % 60;
      const mins    = Math.floor(totalSecs / 60) % 60;
      const hours   = Math.floor(totalSecs / 3600) % 24;
      const days    = Math.floor(totalSecs / 86400) % 30;
      const months  = Math.floor(totalSecs / (86400 * 30));
      setRemaining({ months, days, hours, mins, secs });
    };

    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [endDate, isAdmin]);

  // Per-language unit labels (month:day:hour:minute:second — no year)
  const unitLabels = {
    qq: ['ay', 'kún', 'saat', 'minut', 'sekund'],
    uz: ['oy', 'kun', 'soat', 'daqiqa', 'soniya'],
    ru: ['мес', 'день', 'час', 'мин', 'сек'],
    en: ['mon', 'day', 'hour', 'min', 'sec'],
  };
  const labels = unitLabels[lang] || unitLabels.en;

  // Admin: show unlimited badge
  if (isAdmin) {
    return (
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary/10 border border-primary/30">
        <Infinity className="w-4 h-4 text-primary" />
        <span className="text-sm font-bold text-primary">{t('unlimited')}</span>
      </div>
    );
  }

  if (!endDate) return null;

  const expired = !remaining;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="w-4 h-4 shrink-0" />
        <span>{t('subscriptionExpiry')}</span>
      </div>
      {expired ? (
        <div className="px-3 py-2 rounded-xl bg-destructive/10 border border-destructive/20 text-xs font-semibold text-destructive">
          {t('subscriptionExpired')}
        </div>
      ) : (
        <div className="flex gap-1.5 flex-wrap">
          {[
            { val: remaining?.months, unit: labels[0] },
            { val: remaining?.days,   unit: labels[1] },
            { val: remaining?.hours,  unit: labels[2] },
            { val: remaining?.mins,   unit: labels[3] },
            { val: remaining?.secs,   unit: labels[4] },
          ].map(({ val, unit }) => (
            <div
              key={unit}
              className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-2 min-w-[46px] border ${
                isPremium
                  ? 'bg-accent/10 border-accent/30 text-accent'
                  : 'bg-muted border-border text-foreground'
              }`}
            >
              <span className="text-sm font-bold leading-none">{pad(val)}</span>
              <span className="text-[9px] font-medium text-muted-foreground mt-1 leading-none text-center">{unit}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}