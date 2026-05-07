import React from 'react';
import { Wifi, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGoldPrice } from '@/lib/useGoldPrice';
import { useI18n } from '@/lib/i18n';

export default function LivePriceButton({ onPrice }) {
  const { price, loading, fetchPrice } = useGoldPrice();
  const { t } = useI18n();

  const handleClick = async () => {
    const p = await fetchPrice();
    if (p && onPrice) onPrice(String(p));
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleClick}
        disabled={loading}
        className="h-9 text-xs gap-1.5 border-accent/50 text-foreground hover:bg-accent/10"
      >
        {loading
          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
          : <Wifi className="w-3.5 h-3.5 text-accent" />
        }
        {loading ? '...' : t('livePrice')}
      </Button>
      {price && !loading && (
        <span className="text-xs font-semibold text-accent">${price.toFixed(2)}</span>
      )}
    </div>
  );
}